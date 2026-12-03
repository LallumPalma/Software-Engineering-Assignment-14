import { describe, it, expect } from 'vitest';
import { checkAvailability } from './bookingLogic';
import type { Room } from '../data/rooms';

function makeRoom(
  bookings: Room['bookings'] = [],
  blocked = false
): Room {
  return {
    id: 'test-room',
    name: 'Test Room',
    building: 'Test Building',
    capacity: 10,
    blocked,
    bookings,
  };
}

describe('Smart Campus Task #04 - Booking Tests', () => {

  const now = 500;

  // TEST 1: Duration = 0

  it('rejects a zero-minute booking', () => {
    const room = makeRoom();

    const result = checkAvailability({
      room,
      start: 600,
      end: 600,
      now,
    });

    expect(result.status).toBe('unavailable');

    if (result.status === 'unavailable') {
      expect(result.reason).toContain(
        'Start must be earlier than end'
      );
    }
  });

  // TEST 2: Duration = 120

  it('accepts a booking with exactly 120 minutes', () => {
    const room = makeRoom();

    const result = checkAvailability({
      room,
      start: 600,
      end: 720,
      now,
    });

    expect(result.status).toBe('available');
  });

  // TEST 3: Duration = 121

  it('rejects a 121-minute booking with a clear message', () => {
    const room = makeRoom();

    const result = checkAvailability({
      room,
      start: 600,
      end: 721,
      now,
    });

    expect(result.status).toBe('unavailable');

    if (result.status === 'unavailable') {
      expect(result.reason).toContain('120 minutes');
      expect(result.reason).toContain('121 minutes');
    }
  });

  // TEST 4: Overlapping bookings

  it('rejects overlapping bookings', () => {
    const room = makeRoom([
      {
        start: 600,
        end: 660,
        bookedBy: 'Existing booking',
      },
    ]);

    const result = checkAvailability({
      room,
      start: 630,
      end: 690,
      now,
    });

    expect(result.status).toBe('unavailable');

    if (result.status === 'unavailable') {
      expect(result.reason).toContain(
        'Overlaps an existing booking'
      );
    }
  });

  // TEST 5: Blocked room

  it('rejects bookings when the room is blocked', () => {
    const room = makeRoom([], true);

    const result = checkAvailability({
      room,
      start: 600,
      end: 660,
      now,
    });

    expect(result.status).toBe('unavailable');

    if (result.status === 'unavailable') {
      expect(result.reason).toContain('currently blocked');
    }
  });

  // TEST 6: Start time must be in the future

  it('rejects a booking in the past', () => {
    const room = makeRoom();

    const result = checkAvailability({
      room,
      start: 490,
      end: 550,
      now: 500,
    });

    expect(result.status).toBe('unavailable');

    if (result.status === 'unavailable') {
      expect(result.reason).toContain(
        'Start time must be strictly later'
      );
    }
  });

  // TEST 7: Adjacent bookings

  it('BUG-A: allows bookings that touch at an endpoint', () => {
    const room = makeRoom([
      {
        start: 600,
        end: 660,
        bookedBy: 'Existing booking',
      },
    ]);

    const result = checkAvailability({
      room,
      start: 660,
      end: 720,
      now,
    });

    expect(result.status).toBe('available');
  });

  // TEST 8: Existing booking data must remain unchanged

  it('BUG-B: does not mutate the original bookings array', () => {
    const bookings = [
      {
        start: 720,
        end: 780,
        bookedBy: 'Second',
      },
      {
        start: 600,
        end: 660,
        bookedBy: 'First',
      },
    ];

    const original = bookings.map(
      (booking) => ({ ...booking })
    );

    const room = makeRoom(bookings);

    checkAvailability({
      room,
      start: 800,
      end: 860,
      now,
    });

    expect(bookings).toEqual(original);
  });

});