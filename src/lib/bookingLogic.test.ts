
import { describe, it, expect } from 'vitest';
import { checkAvailability } from './bookingLogic';
import type { Room } from '../data/rooms';

function makeRoom(bookings: Room['bookings'] = []): Room {
  return {
    id: 'test-room',
    name: 'Test Room',
    building: 'Test Building',
    capacity: 10,
    blocked: false,
    bookings,
  };
}

describe('Smart Campus booking regression tests', () => {
  it('BUG-A: allows bookings that touch at an endpoint', () => {
    const room = makeRoom([
      { start: 600, end: 660, bookedBy: 'Existing booking' },
    ]);

    const result = checkAvailability({
      room,
      start: 660,
      end: 720,
      now: 500,
    });

    expect(result.status).toBe('available');
  });

  it('BUG-B: does not mutate the original bookings array', () => {
    const bookings = [
      { start: 720, end: 780, bookedBy: 'Second' },
      { start: 600, end: 660, bookedBy: 'First' },
    ];

    const original = structuredClone(bookings);
    const room = makeRoom(bookings);

    checkAvailability({
      room,
      start: 800,
      end: 860,
      now: 500,
    });

    expect(bookings).toEqual(original);
  });
});
