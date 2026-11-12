import { useCallback, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { toast } from 'sonner';
import { Button } from '../../components/ui/button';
import { apiGet, apiPatch } from '../../lib/api';
import { formatDeparture, formatDirection } from '../../lib/booking';
import type { FineRecord, FineStatus } from '../../lib/types';

interface BookingSettingsResponse {
  id: string;
  noShowFineTk: number;
  updatedAt?: string;
}

const fieldClass =
  'w-full rounded-lg border border-gray-300 px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600';

function fineStatusBadge(status: FineStatus) {
  return status === 'unpaid' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700';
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
    <div className="p-4 pt-16 lg:p-8 lg:pt-8">
      <div className="mb-8">
        <h1 className="mb-2 text-3xl">Student Fines</h1>
        <p className="text-gray-600">
          View no-show fines for students, mark them paid offline, and update the fine amount used for future departures.
        </p>
      </div>

      <div className="mb-8 grid gap-6 lg:grid-cols-3">
        <motion.div
          className="rounded-xl bg-white p-6 shadow-md lg:col-span-2"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2 className="mb-2 text-lg">Current no-show fine</h2>
          <p className="mb-4 text-sm text-gray-600">
            Changing this amount does not rewrite old fines. Next Depart uses the new value for new student no-shows only.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label className="mb-2 block text-sm text-gray-600" htmlFor="no-show-fine-tk">
                Amount (tk)
              </label>
              <input
                id="no-show-fine-tk"
                type="number"
                min={0}
                step={1}
                className={fieldClass}
                value={fineInput}
                onChange={(event) => setFineInput(event.target.value)}
              />
            </div>
            <Button
              onClick={handleSaveFineAmount}
              disabled={savingSettings}
              className="bg-blue-700 text-white hover:bg-blue-800"
            >
              {savingSettings ? 'Saving...' : 'Update fine amount'}
            </Button>
          </div>
          {settings && (
            <p className="mt-3 text-xs text-gray-500">Active setting: {settings.noShowFineTk} tk</p>
          )}
        </motion.div>

        <motion.div
          className="rounded-xl bg-white p-6 shadow-md"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <div className="mb-2 text-2xl text-red-600">{status === 'unpaid' ? unpaidCount : fines.length}</div>
          <div className="text-sm text-gray-600">
            {status === 'unpaid' ? 'Unpaid fines in this list' : 'Fines in this list'}
          </div>
          {status === 'unpaid' && (
            <div className="mt-3 text-sm text-gray-700">Total unpaid: {unpaidTotal} tk</div>
          )}
        </motion.div>
      </div>

      <div className="mb-6 rounded-xl bg-white p-6 shadow-md">
        <label className="mb-2 block text-sm text-gray-600" htmlFor="fine-status-filter">
          Status filter
        </label>
        <select
          id="fine-status-filter"
          className={`max-w-xs ${fieldClass}`}
          value={status}
          onChange={(event) => setStatus(event.target.value as '' | FineStatus)}
        >
          <option value="unpaid">Unpaid</option>
          <option value="paid">Paid</option>
          <option value="">All</option>
        </select>
      </div>

      {loading && <p className="text-gray-600">Loading fines...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && fines.length === 0 && (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-8 text-center text-gray-600">
          No student fines match this filter.
        </div>
      )}

      {!loading && !error && fines.length > 0 && (
        <motion.div
          className="overflow-hidden rounded-xl bg-white shadow-md"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm text-gray-600">Student</th>
                  <th className="px-6 py-4 text-left text-sm text-gray-600">Email</th>
                  <th className="px-6 py-4 text-left text-sm text-gray-600">Trip</th>
                  <th className="px-6 py-4 text-left text-sm text-gray-600">Amount</th>
                  <th className="px-6 py-4 text-left text-sm text-gray-600">Status</th>
                  <th className="px-6 py-4 text-left text-sm text-gray-600">Created</th>
                  <th className="px-6 py-4 text-left text-sm text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {fines.map((fine) => (
                  <tr key={fine.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm">{fine.userName}</td>
                    <td className="px-6 py-4 text-sm">{fine.userEmail}</td>
                    <td className="px-6 py-4 text-sm">
                      {fine.trip ? (
                        <div>
                          <div>
                            {fine.trip.busId} · {fine.trip.routeLabel}
                          </div>
                          <div className="text-xs text-gray-500">
                            {formatDirection(fine.trip.direction)} · {formatDeparture(fine.trip.departureAt)}
                          </div>
                        </div>
                      ) : (
                        fine.tripId
                      )}
                    </td>
                    <td className="px-6 py-4 text-sm">{fine.amount} tk</td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-block rounded-full px-3 py-1 text-xs capitalize ${fineStatusBadge(fine.status)}`}
                      >
                        {fine.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm">{formatDeparture(fine.createdAt)}</td>
                    <td className="px-6 py-4">
                      {fine.status === 'unpaid' ? (
                        <Button
                          size="sm"
                          disabled={payingId === fine.id}
                          onClick={() => void handleMarkPaid(fine.id)}
                          className="bg-emerald-700 text-white hover:bg-emerald-800"
                        >
                          {payingId === fine.id ? 'Saving...' : 'Mark Paid'}
                        </Button>
                      ) : (
                        <span className="text-sm text-gray-500">Paid offline</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
}
