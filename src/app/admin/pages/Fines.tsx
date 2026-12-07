import { useCallback, useEffect, useState } from 'react';
import { Receipt } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { LoadingScreen } from '../../components/LoadingScreen';
import { Button } from '../../components/ui/button';
import { cn } from '../../components/ui/utils';
import { apiGet, apiPatch } from '../../lib/api';
import { formatBookingStatus, formatDeparture, formatDirection } from '../../lib/booking';
import type { FineRecord, FineStatus } from '../../lib/types';
import { AdminCard } from '../components/AdminCard';
import { AdminPageHeader } from '../components/AdminPageHeader';
import {
  adminBadgeBaseClass,
  adminFieldClass,
  adminLabelClass,
  adminMonoClass,
  adminStatusChipClass,
  adminTableCellClass,
  adminTableClass,
  adminTableHeadCellClass,
  adminTableHeadClass,
  adminTableRowClass,
  adminTableWrapClass,
} from '../ui';

interface BookingSettingsResponse {
  id: string;
  noShowFineTk: number;
  updatedAt?: string;
}

function fineStatusBadge(status: FineStatus) {
  return status === 'unpaid' ? adminStatusChipClass.danger : adminStatusChipClass.success;
}

export function Fines() {
  const [status, setStatus] = useState<'' | FineStatus>('unpaid');
  const [fines, setFines] = useState<FineRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);

  const [settings, setSettings] = useState<BookingSettingsResponse | null>(null);
  const [fineInput, setFineInput] = useState('20');
  const [savingSettings, setSavingSettings] = useState(false);

  const loadFines = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (status) params.set('status', status);
      const query = params.toString();
      const data = await apiGet<FineRecord[]>(`/fines${query ? `?${query}` : ''}`, true);
      setFines(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load fines');
    } finally {
      setLoading(false);
    }
  }, [status]);

  const loadSettings = useCallback(async () => {
    try {
      const data = await apiGet<BookingSettingsResponse>('/booking-settings', true);
      setSettings(data);
      setFineInput(String(data.noShowFineTk));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to load fine settings');
    }
  }, []);

  useEffect(() => {
    loadFines();
  }, [loadFines]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  async function handleMarkPaid(fineId: string) {
    try {
      setPayingId(fineId);
      await apiPatch(`/fines/${fineId}/pay`, {}, true);
      toast.success('Fine marked as paid (offline)');
      await loadFines();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to mark fine paid');
    } finally {
      setPayingId(null);
    }
  }

  async function handleSaveFineAmount() {
    const amount = Number(fineInput);
    if (!Number.isFinite(amount) || amount < 0) {
      toast.error('Enter a valid non-negative fine amount');
      return;
    }

    try {
      setSavingSettings(true);
      const data = await apiPatch<BookingSettingsResponse>(
        '/booking-settings',
        { noShowFineTk: amount },
        true,
      );
      setSettings(data);
      setFineInput(String(data.noShowFineTk));
      toast.success(`No-show fine updated to ${data.noShowFineTk} tk`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to update fine amount');
    } finally {
      setSavingSettings(false);
    }
  }

  const unpaidCount = fines.filter((fine) => fine.status === 'unpaid').length;
  const unpaidTotal = fines
    .filter((fine) => fine.status === 'unpaid')
    .reduce((sum, fine) => sum + fine.amount, 0);

  return (
    <div className="p-4 text-transit-on-surface sm:p-6 lg:p-8">
      <AdminPageHeader
        eyebrow="DAY-OF OPS"
        title="Student Fines"
        description="Offline no-show fines from Depart. Mark Paid clears the student’s unpaid banner live and hides the fine on their My Bookings list. Paid history stays here for audit."
      />

      <div className="mb-8 grid gap-6 lg:grid-cols-3">
        <motion.div
          className="lg:col-span-2"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <AdminCard rim>
            <h2 className="mb-2 flex items-center gap-3 text-lg font-semibold tracking-tight">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10 text-rose-700 dark:text-rose-300">
                <Receipt className="h-5 w-5" />
              </span>
              Current no-show fine
            </h2>
            <p className="mb-4 text-sm text-transit-on-surface-variant">
              Changing this amount does not rewrite old fines. Next Depart uses the new value for new
              student no-shows only.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label className={adminLabelClass} htmlFor="no-show-fine-tk">
                  Amount (tk)
                </label>
                <input
                  id="no-show-fine-tk"
                  type="number"
                  min={0}
                  step={1}
                  className={adminFieldClass}
                  value={fineInput}
                  onChange={(event) => setFineInput(event.target.value)}
                />
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={handleSaveFineAmount}
                disabled={savingSettings}
                className="h-9"
              >
                {savingSettings ? 'Saving…' : 'Update fine amount'}
              </Button>
            </div>
            {settings && (
              <p className={`mt-3 text-xs text-transit-on-surface-variant ${adminMonoClass}`}>
                Active setting: {settings.noShowFineTk} tk
              </p>
            )}
          </AdminCard>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <AdminCard rim className="h-full">
            <div className={`mb-2 text-2xl font-semibold tracking-tight text-red-600 dark:text-red-300 ${adminMonoClass}`}>
              {status === 'unpaid' ? unpaidCount : fines.length}
            </div>
            <div className="font-mono text-[11px] font-semibold tracking-[0.08em] text-transit-on-surface-variant uppercase">
              {status === 'unpaid' ? 'Unpaid fines in this list' : 'Fines in this list'}
            </div>
            {status === 'unpaid' && (
              <div className={`mt-3 text-sm text-transit-on-surface ${adminMonoClass}`}>
                Total unpaid: {unpaidTotal} tk
              </div>
            )}
          </AdminCard>
        </motion.div>
      </div>

      <AdminCard className="mb-6">
        <label className={adminLabelClass} htmlFor="fine-status-filter">
          Status filter
        </label>
        <select
          id="fine-status-filter"
          className={cn(adminFieldClass, 'max-w-xs')}
          value={status}
          onChange={(event) => setStatus(event.target.value as '' | FineStatus)}
        >
          <option value="unpaid">Unpaid</option>
          <option value="paid">Paid</option>
          <option value="">All</option>
        </select>
      </AdminCard>

      {loading && <LoadingScreen variant="section" label="Loading fines…" />}
      {error && <p className="font-mono text-sm text-red-600 dark:text-red-300">{error}</p>}

      {!loading && !error && fines.length === 0 && (
        <div className="rounded-xl border border-dashed border-transit-outline-variant/50 bg-transit-surface p-8 text-center text-transit-on-surface-variant">
          No student fines match this filter.
        </div>
      )}

      {!loading && !error && fines.length > 0 && (
        <motion.div
          className={adminTableWrapClass}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <table className={adminTableClass}>
            <thead className={adminTableHeadClass}>
              <tr>
                <th className={adminTableHeadCellClass}>Student</th>
                <th className={adminTableHeadCellClass}>Trip</th>
                <th className={adminTableHeadCellClass}>Seat</th>
                <th className={adminTableHeadCellClass}>Booking status</th>
                <th className={adminTableHeadCellClass}>Amount</th>
                <th className={adminTableHeadCellClass}>Fine status</th>
                <th className={adminTableHeadCellClass}>Created</th>
                <th className={adminTableHeadCellClass}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {fines.map((fine) => (
                <tr key={fine.id} className={adminTableRowClass}>
                  <td className={adminTableCellClass}>
                    <div>{fine.userName}</div>
                    <div className={`text-xs text-transit-on-surface-variant ${adminMonoClass}`}>
                      {fine.userEmail}
                    </div>
                  </td>
                  <td className={adminTableCellClass}>
                    {fine.trip ? (
                      <div>
                        <div>
                          <span className={adminMonoClass}>{fine.trip.busId}</span>
                          {' · '}
                          {fine.trip.routeLabel}
                        </div>
                        <div className={`text-xs text-transit-on-surface-variant ${adminMonoClass}`}>
                          {formatDirection(fine.trip.direction)} ·{' '}
                          {formatDeparture(fine.trip.departureAt)}
                        </div>
                      </div>
                    ) : (
                      <span className={adminMonoClass}>{fine.tripId}</span>
                    )}
                  </td>
                  <td className={`${adminTableCellClass} ${adminMonoClass}`}>
                    {fine.seatNo != null ? fine.seatNo : '—'}
                  </td>
                  <td className={adminTableCellClass}>
                    <span className={`${adminBadgeBaseClass} ${adminStatusChipClass.warning}`}>
                      {formatBookingStatus(fine.bookingStatus || 'no_show')}
                    </span>
                    {fine.bookingStatus === 'no_show' && (
                      <div className="mt-1 text-[11px] text-transit-on-surface-variant">
                        Linked booking marked no-show
                      </div>
                    )}
                  </td>
                  <td className={`${adminTableCellClass} ${adminMonoClass}`}>{fine.amount} tk</td>
                  <td className={adminTableCellClass}>
                    <span
                      className={`${adminBadgeBaseClass} capitalize ${fineStatusBadge(fine.status)}`}
                    >
                      {fine.status}
                    </span>
                  </td>
                  <td className={`${adminTableCellClass} ${adminMonoClass}`}>
                    {formatDeparture(fine.createdAt)}
                  </td>
                  <td className={adminTableCellClass}>
                    {fine.status === 'unpaid' ? (
                      <Button
                        size="sm"
                        disabled={payingId === fine.id}
                        onClick={() => void handleMarkPaid(fine.id)}
                        className={cn(
                          'h-8 border-0 bg-emerald-600 text-white shadow-sm hover:bg-emerald-700',
                          'dark:bg-emerald-500/90 dark:text-white dark:hover:bg-emerald-500',
                        )}
                      >
                        {payingId === fine.id ? 'Marking paid…' : 'Mark Paid'}
                      </Button>
                    ) : (
                      <span className={`${adminBadgeBaseClass} ${adminStatusChipClass.success}`}>
                        Paid
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
      )}
    </div>
  );
}
