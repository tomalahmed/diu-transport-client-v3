import type { SeatCell, SeatState } from '../lib/types';

interface SeatMapProps {
  seats: SeatCell[];
  selectedSeatNo: number | null;
  onSelect: (seatNo: number) => void;
  disabled?: boolean;
}

const SEAT_STYLES: Record<SeatState, string> = {
  free: 'border-slate-300 bg-white text-slate-800 hover:border-blue-600 hover:bg-blue-50',
  booked: 'cursor-not-allowed border-slate-300 bg-slate-200 text-slate-500',
  mine: 'cursor-default border-blue-700 bg-blue-600 text-white',
  teacher_reserved: 'cursor-not-allowed border-amber-400 bg-amber-100 text-amber-950',
};

const LEGEND: Array<{ state: SeatState; label: string; swatch: string }> = [
  { state: 'free', label: 'Available', swatch: 'border-slate-300 bg-white' },
  { state: 'booked', label: 'Taken', swatch: 'border-slate-300 bg-slate-200' },
  { state: 'mine', label: 'Your seat', swatch: 'border-blue-700 bg-blue-600' },
  { state: 'teacher_reserved', label: 'Teacher', swatch: 'border-amber-400 bg-amber-100' },
];

function seatLabel(seat: SeatCell) {
  if (seat.state === 'booked') return `Seat ${seat.seatNo}, taken`;
  if (seat.state === 'mine') return `Seat ${seat.seatNo}, your seat`;
  if (seat.state === 'teacher_reserved') return `Seat ${seat.seatNo}, reserved for teachers`;
  return `Seat ${seat.seatNo}, available`;
}

export function SeatMap({ seats, selectedSeatNo, onSelect, disabled = false }: SeatMapProps) {
  return (
    <div>
      <div className="mb-3 text-center text-xs tracking-wide text-slate-500 uppercase">Front of bus</div>
      <div className="grid grid-cols-4 gap-2 sm:gap-3" aria-label="Seat map">
        {seats.map((seat) => {
          const selectable = !disabled && seat.state === 'free';
          const selected = selectable && selectedSeatNo === seat.seatNo;

          return (
            <button
              key={seat.seatNo}
              type="button"
              aria-label={seatLabel(seat)}
              aria-pressed={selected}
              disabled={!selectable}
              title={seatLabel(seat)}
              onClick={() => {
                if (selectable) onSelect(seat.seatNo);
              }}
              className={`flex min-h-14 flex-col items-center justify-center rounded-lg border px-1 py-2 text-sm transition-colors ${
                SEAT_STYLES[seat.state]
              } ${selected ? 'ring-2 ring-blue-600 ring-offset-2' : ''}`}
            >
              <span className="font-medium">{seat.seatNo}</span>
              {seat.state === 'teacher_reserved' && (
                <span className="text-[10px] leading-tight font-medium">Teacher</span>
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-600">
        {LEGEND.map((item) => (
          <span key={item.state} className="inline-flex items-center gap-2">
            <span className={`h-3.5 w-3.5 rounded border ${item.swatch}`} />
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}
