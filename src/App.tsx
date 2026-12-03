import { useState } from 'react';
import { CheckCircle2, XCircle, Clock, DoorClosed, Building2, Users, Ban, Info } from 'lucide-react';
import { ROOMS, Room } from '@/data/rooms';
import {
  checkAvailability,
  timeToMinutes,
  minutesToTime,
  AvailabilityResult,
} from '@/lib/bookingLogic';

function currentMinutesNow(): number {
  const now = new Date();
  const m = now.getHours() * 60 + now.getMinutes();
  return Math.min(Math.max(m, 0), 1439);
}

export default function App() {
  const [roomId, setRoomId] = useState<string>(ROOMS[0].id);
  const [startTime, setStartTime] = useState<string>('09:00');
  const [endTime, setEndTime] = useState<string>('10:00');
  const [result, setResult] = useState<AvailabilityResult | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const room = ROOMS.find((r) => r.id === roomId) as Room;

  function handleCheck(e: React.FormEvent) {
    e.preventDefault();
    const start = timeToMinutes(startTime);
    const end = timeToMinutes(endTime);
    if (start === null || end === null) {
      setResult({ status: 'unavailable', reason: 'Please enter valid times in 24-hour HH:MM format.' });
      setSubmitted(true);
      return;
    }
    const res = checkAvailability({ room, start, end, now: currentMinutesNow() });
    setResult(res);
    setSubmitted(true);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-3xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
              <Building2 size={22} />
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Smart Campus Room Availability Checker</h1>
              <p className="text-sm text-slate-500">Check whether a university room is free for your requested time.</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        <section className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <Info size={18} className="text-emerald-600 mt-0.5 shrink-0" />
            <div className="text-sm text-slate-600 space-y-1">
              <p>Select a room, choose a start and end time, and click <span className="font-semibold">Check Availability</span>. Bookings are at most 120 minutes, must start after the current time, and cannot overlap existing bookings (touching endpoints are fine).</p>
            </div>
          </div>
        </section>

        <form onSubmit={handleCheck} className="bg-white rounded-xl border border-slate-200 p-4 sm:p-6 space-y-5">
          <div>
            <label htmlFor="room" className="block text-sm font-semibold text-slate-700 mb-1.5">
              Room
            </label>
            <select
              id="room"
              value={roomId}
              onChange={(e) => { setRoomId(e.target.value); setSubmitted(false); setResult(null); }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {ROOMS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} — {r.building} (cap. {r.capacity}){r.blocked ? ' [blocked]' : ''}
                </option>
              ))}
            </select>
            <RoomSummary room={room} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="start" className="block text-sm font-semibold text-slate-700 mb-1.5">
                Start time
              </label>
              <input
                id="start"
                type="time"
                value={startTime}
                onChange={(e) => { setStartTime(e.target.value); setSubmitted(false); }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label htmlFor="end" className="block text-sm font-semibold text-slate-700 mb-1.5">
                End time
              </label>
              <input
                id="end"
                type="time"
                value={endTime}
                onChange={(e) => { setEndTime(e.target.value); setSubmitted(false); }}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <p className="text-xs text-slate-500">
            Current time: <span className="font-medium text-slate-700">{minutesToTime(currentMinutesNow())}</span>
          </p>

          <button
            type="submit"
            className="w-full sm:w-auto px-5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-sm font-semibold transition-colors"
          >
            Check Availability
          </button>
        </form>

        {submitted && result && <ResultCard result={result} />}

        <BookingsList room={room} />
      </main>

      <footer className="max-w-3xl mx-auto px-4 py-6 text-center text-xs text-slate-400">
        Prototype uses fictional sample data. No booking is actually created.
      </footer>
    </div>
  );
}

function RoomSummary({ room }: { room: Room }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2 text-xs">
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-100 text-slate-600">
        <Building2 size={12} /> {room.building}
      </span>
      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-slate-100 text-slate-600">
        <Users size={12} /> Cap. {room.capacity}
      </span>
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md ${room.blocked ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'}`}>
        {room.blocked ? <><Ban size={12} /> Blocked</> : <><DoorClosed size={12} /> Open</>}
      </span>
    </div>
  );
}

function ResultCard({ result }: { result: AvailabilityResult }) {
  if (result.status === 'available') {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex items-start gap-3">
        <CheckCircle2 className="text-emerald-600 shrink-0 mt-0.5" size={20} />
        <div>
          <p className="font-semibold text-emerald-800">Available</p>
          <p className="text-sm text-emerald-700">This room can be booked for the requested time.</p>
        </div>
      </div>
    );
  }
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-4 flex items-start gap-3">
      <XCircle className="text-red-600 shrink-0 mt-0.5" size={20} />
      <div>
        <p className="font-semibold text-red-800">Not available</p>
        <p className="text-sm text-red-700">{result.reason}</p>
      </div>
    </div>
  );
}

function BookingsList({ room }: { room: Room }) {
  const sorted = [...room.bookings].sort((a, b) => a.start - b.start);
  return (
    <section className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5">
      <h2 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
        <Clock size={16} className="text-slate-500" /> Existing bookings for {room.name}
      </h2>
      {sorted.length === 0 ? (
        <p className="text-sm text-slate-500">No existing bookings.</p>
      ) : (
        <ul className="space-y-2">
          {sorted.map((b, i) => (
            <li key={i} className="flex items-center justify-between text-sm bg-slate-50 rounded-lg px-3 py-2">
              <span className="text-slate-700 font-medium">{minutesToTime(b.start)} – {minutesToTime(b.end)}</span>
              <span className="text-slate-500">{b.bookedBy}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
