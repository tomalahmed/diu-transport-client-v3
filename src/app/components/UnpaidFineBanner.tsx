import { AlertTriangle } from 'lucide-react';

interface UnpaidFineBannerProps {
  unpaidTotal: number;
  unpaidCount: number;
}

export function UnpaidFineBanner({ unpaidTotal, unpaidCount }: UnpaidFineBannerProps) {
  if (unpaidTotal <= 0) {
    return null;
  }

  const fineLabel = unpaidCount === 1 ? 'fine' : 'fines';

  return (
    <div
      className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-amber-950"
      role="status"
    >
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
        <div>
          <p className="font-medium">Unpaid no-show fine</p>
          <p className="mt-1 text-sm text-amber-900">
            {unpaidCount} unpaid {fineLabel} totaling {unpaidTotal} tk. Students cannot reserve
            another seat until an admin marks the fine paid.
          </p>
        </div>
      </div>
    </div>
  );
}
