import { Check } from 'lucide-react';
import type { SeatCell } from '../lib/types';

interface SeatMapProps {
  seats: SeatCell[];
  selectedSeatNo: number | null;
  onSelect: (seatNo: number) => void;
  disabled?: boolean;
  teacherSeatCount?: number;
}

function seatLabel(seat: SeatCell) {
  if (seat.state === 'booked') return `Seat ${seat.seatNo}, taken`;
  if (seat.state === 'mine') return `Seat ${seat.seatNo}, your seat`;
  if (seat.state === 'teacher_reserved') return `Seat ${seat.seatNo}, reserved for teachers`;
  return `Seat ${seat.seatNo}, available`;
}

function seatKind(seatNo: number, teacherSeatCount: number) {
  return seatNo <= teacherSeatCount ? 'Faculty' : 'General';
}

function chunkRows(seats: SeatCell[]) {
  const rows: Array<(SeatCell | null)[]> = [];
  for (let i = 0; i < seats.length; i += 4) {
    const chunk = seats.slice(i, i + 4);
    const left: Array<SeatCell | null> = [chunk[0] ?? null, chunk[1] ?? null];
    const right: Array<SeatCell | null> = [chunk[2] ?? null, chunk[3] ?? null];
    rows.push([...left, ...right]);
  }
  return rows;
}

export function SeatMap({
  seats,
  selectedSeatNo,
  onSelect,
  disabled = false,
  teacherSeatCount = 6,
}: SeatMapProps) {
  const rows = chunkRows(seats);

  return (
    <div className="flex w-full flex-col items-center">
      <div className="mb-4 flex w-full max-w-md flex-col items-center">
        <div className="mb-2 h-1.5 w-32 rounded-full bg-transit-surface-high" />
        <div className="flex w-full items-center justify-between rounded-xl bg-transit-surface-low px-6 py-2">
          <span className="font-label-caps text-[11px] tracking-wide text-transit-on-surface-variant uppercase">
            Entry Door
          </span>
          <span className="font-label-caps text-[11px] tracking-widest text-transit-primary uppercase">
            Driver Cockpit
          </span>
        </div>
      </div>

      <div className="flex w-full max-w-md flex-col gap-2" aria-label="Seat map">
        {rows.map((row, rowIndex) => {
          const left = row.slice(0, 2);
          const right = row.slice(2, 4);
          return (
            <div key={`row-${rowIndex}`} className="grid grid-cols-5 items-center gap-1">
              {left.map((seat, i) => (
                <SeatButton
                  key={seat?.seatNo ?? `l-${rowIndex}-${i}`}
                  seat={seat}
                  selectedSeatNo={selectedSeatNo}
                  onSelect={onSelect}
                  disabled={disabled}
                  teacherSeatCount={teacherSeatCount}
                />
              ))}
              <div className="font-label-caps flex items-center justify-center text-[10px] text-transit-outline-variant/60 uppercase">
                Aisle
              </div>
              {right.map((seat, i) => (
                <SeatButton
                  key={seat?.seatNo ?? `r-${rowIndex}-${i}`}
                  seat={seat}
                  selectedSeatNo={selectedSeatNo}
                  onSelect={onSelect}
                  disabled={disabled}
                  teacherSeatCount={teacherSeatCount}
                />
              ))}
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex w-full max-w-md items-center justify-center">
        <span className="font-label-caps text-[10px] tracking-widest text-transit-outline-variant uppercase">
          Rear Emergency Evacuation Door
        </span>
      </div>
    </div>
  );
}

function SeatButton({
  seat,
  selectedSeatNo,
  onSelect,
  disabled,
  teacherSeatCount,
}: {
  seat: SeatCell | null;
  selectedSeatNo: number | null;
  onSelect: (seatNo: number) => void;
  disabled: boolean;
  teacherSeatCount: number;
}) {
  if (!seat) {
    return <div className="h-12 bg-transparent" />;
  }

  const selectable = !disabled && seat.state === 'free';
  const selected = selectable && selectedSeatNo === seat.seatNo;
  const isFacultySeat = seat.seatNo <= teacherSeatCount;
  const kind = seatKind(seat.seatNo, teacherSeatCount);

  let className =
    'relative flex h-12 flex-col items-center justify-center rounded-lg p-1 text-center transition-all';

  if (seat.state === 'booked') {
    className +=
      ' cursor-not-allowed select-none bg-transit-surface-highest text-transit-on-surface-variant/40';
  } else if (seat.state === 'mine') {
    className += ' cursor-default bg-transit-primary text-white';
  } else if (seat.state === 'teacher_reserved') {
    className += ' cursor-not-allowed bg-amber-100 text-amber-950';
  } else if (selected) {
    className +=
      ' scale-105 bg-transit-primary text-white shadow-[0_0_16px_rgba(29,78,216,0.4)]';
  } else if (isFacultySeat) {
    className += ' bg-amber-100 text-amber-950 hover:bg-amber-200';
  } else {
    className += ' bg-transit-surface-low text-transit-on-surface hover:bg-transit-surface-container';
  }

  const statusText =
    seat.state === 'booked'
      ? 'Taken'
      : selected
        ? 'Selected'
        : seat.state === 'mine'
          ? 'Yours'
          : seat.state === 'teacher_reserved'
            ? 'Faculty'
            : kind;

  return (
    <button
      type="button"
      aria-label={seatLabel(seat)}
      aria-pressed={selected}
      disabled={!selectable}
      title={seatLabel(seat)}
      onClick={() => {
        if (selectable) onSelect(seat.seatNo);
      }}
      className={className}
    >
      <span className="font-label-caps text-[11px] font-bold">{seat.seatNo}</span>
      <span
        className={`text-[10px] leading-none ${
          selected || seat.state === 'mine'
            ? 'font-medium text-white/80'
            : seat.state === 'booked'
              ? ''
              : isFacultySeat || seat.state === 'teacher_reserved'
                ? 'font-semibold text-amber-800'
                : 'text-transit-on-surface-variant'
        }`}
      >
        {statusText}
      </span>
      {selected && (
        <span className="absolute -top-1.5 -right-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-transit-tertiary-fixed text-transit-on-secondary-fixed">
          <Check className="h-2.5 w-2.5 stroke-[3]" />
        </span>
      )}
    </button>
  );
}
