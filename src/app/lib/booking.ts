import type { BookingStatus, TripStatus } from './types';

export const CANCEL_CUTOFF_MINUTES = 5;
export const TEACHER_SEAT_RELEASE_MINUTES = 10;

const BOOKABLE_TRIP_STATUSES = new Set<TripStatus>(['scheduled', 'boarding']);

export function isPortalBookingRole(role?: string | null) {
  return role === 'student' || role === 'teacher';
}

export function isBookableTripStatus(status: string) {
  return BOOKABLE_TRIP_STATUSES.has(status as TripStatus);
}

export function todayIsoDate() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export function isIsoDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

/** Booking dates must be today or later (YYYY-MM-DD lexicographic compare works). */
export function clampBookingDate(value: string) {
  const today = todayIsoDate();
  if (!isIsoDate(value) || value < today) {
    return today;
  }
  return value;
}

export function formatDeparture(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return iso;
  }

  return date.toLocaleString('en-GB', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDirection(direction: string) {
  if (direction === 'outbound') return 'Outbound';
  if (direction === 'return') return 'Return';
  return direction;
}

export function formatTripStatus(status: string) {
  if (status === 'no_show') return 'No-show';
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function tripStatusBadgeClass(status: string) {
  switch (status) {
    case 'scheduled':
      return 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300';
    case 'boarding':
      return 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300';
    case 'running':
      return 'bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300';
    case 'completed':
      return 'bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-300';
    case 'cancelled':
      return 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300';
    default:
      return 'bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-300';
  }
}

export function bookingStatusBadgeClass(status: string) {
  switch (status) {
    case 'booked':
      return 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-300';
    case 'boarded':
      return 'bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-300';
    case 'cancelled':
      return 'bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-400';
    case 'no_show':
      return 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300';
    default:
      return 'bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-300';
  }
}

export function formatBookingStatus(status: BookingStatus) {
  if (status === 'no_show') return 'No-show';
  return status.charAt(0).toUpperCase() + status.slice(1);
}

export function canCancelBooking(status: BookingStatus, departureAt?: string, now = Date.now()) {
  if (status !== 'booked' || !departureAt) {
    return false;
  }

  const cutoff = new Date(departureAt).getTime() - CANCEL_CUTOFF_MINUTES * 60 * 1000;
  return now < cutoff;
}
