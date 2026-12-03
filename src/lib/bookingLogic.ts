import { Booking, Room } from '@/data/rooms';

export const MINUTES_PER_DAY = 1440;

export function timeToMinutes(time: string): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  if (!match) return null;
  const hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  if (hours < 0 || hours > 23 || minutes < 0 || minutes > 59) return null;
  return hours * 60 + minutes;
}

export function minutesToTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export type AvailabilityResult =
  | { status: 'available' }
  | { status: 'unavailable'; reason: string };

export interface CheckParams {
  room: Room;
  start: number;
  end: number;
  now: number;
}

export function checkAvailability({ room, start, end, now }: CheckParams): AvailabilityResult {
  if (now < 0 || now > 1439) {
    return { status: 'unavailable', reason: 'The current time is outside the valid range (00:00–23:59).' };
  }
  if (start < 0 || end > MINUTES_PER_DAY || start >= end) {
    return { status: 'unavailable', reason: 'Start must be earlier than end, and both must fall within 00:00–24:00.' };
  }
  if (!(start > now)) {
    return { status: 'unavailable', reason: `Start time must be strictly later than the current time (${minutesToTime(now)}).` };
  }
  const duration = end - start;
  if (duration > 120) {
    return { status: 'unavailable', reason: `Duration cannot exceed 120 minutes.
Maximum allowed duration is 120 minutes.` };
  }
  if (room.blocked) {
    return { status: 'unavailable', reason: `${room.name} is currently blocked and cannot be booked.` };
  }
  const conflict = findConflict(room.bookings, start, end);
  if (conflict) {
    return {
      status: 'unavailable',
      reason: `Overlaps an existing booking (${minutesToTime(conflict.start)}–${minutesToTime(conflict.end)} by ${conflict.bookedBy}). Touching endpoints are allowed.`,
    };
  }
  return { status: 'available' };
}

export function findConflict(
  bookings: Booking[],
  start: number,
  end: number
): Booking | null {
  for (const booking of bookings) {
    const overlaps =
      start < booking.end &&
      booking.start < end;

    if (overlaps) {
      return booking;
    }
  }

  return null;
}
