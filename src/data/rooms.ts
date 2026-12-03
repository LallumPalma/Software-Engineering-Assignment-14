export interface Booking {
  start: number; // minutes after midnight
  end: number; // minutes after midnight
  bookedBy: string;
}

export interface Room {
  id: string;
  name: string;
  building: string;
  capacity: number;
  blocked: boolean;
  bookings: Booking[];
}

export const ROOMS: Room[] = [
  {
    id: 'eng-201',
    name: 'Engineering 201',
    building: 'Kingsbury Hall',
    capacity: 40,
    blocked: false,
    bookings: [
      { start: 540, end: 600, bookedBy: 'CS 101 Lecture' },
      { start: 780, end: 840, bookedBy: 'Faculty Meeting' },
    ],
  },
  {
    id: 'sci-110',
    name: 'Science 110',
    building: 'Hawthorne Labs',
    capacity: 24,
    blocked: false,
    bookings: [
      { start: 600, end: 660, bookedBy: 'Chem Lab' },
    ],
  },
  {
    id: 'lib-study-a',
    name: 'Library Study Room A',
    building: 'Central Library',
    capacity: 8,
    blocked: true,
    bookings: [
      { start: 480, end: 540, bookedBy: 'Maintenance' },
    ],
  },
  {
    id: 'bus-305',
    name: 'Business 305',
    building: 'Mercer Hall',
    capacity: 60,
    blocked: false,
    bookings: [
      { start: 900, end: 960, bookedBy: 'Guest Lecture' },
      { start: 1020, end: 1080, bookedBy: 'Career Workshop' },
    ],
  },
  {
    id: 'art-12',
    name: 'Art Studio 12',
    building: 'Whitfield Arts',
    capacity: 16,
    blocked: false,
    bookings: [],
  },
];
