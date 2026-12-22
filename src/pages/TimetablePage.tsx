import { useState } from 'react';
import { StreamType, TimetableSlot } from '../mocks/erpData';

interface TimetablePageProps {
  slots: TimetableSlot[];
}

const DAYS: Array<'All' | TimetableSlot['day']> = [
  'All',
  'Mon',
  'Tue',
  'Wed',
  'Thu',
  'Fri',
  'Sat',
];
const STREAMS: Array<'All' | StreamType> = [
  'All',
  'Science',
  'Commerce',
  'Foundation',
];

export function TimetablePage({ slots }: TimetablePageProps) {
  const [dayFilter, setDayFilter] = useState<'All' | TimetableSlot['day']>('All');
  const [streamFilter, setStreamFilter] = useState<'All' | StreamType>('All');

  const filtered = slots.filter((slot) => {
    const matchesDay = dayFilter === 'All' || slot.day === dayFilter;
    const matchesStream =
      streamFilter === 'All' || slot.stream === streamFilter;
    return matchesDay && matchesStream;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Weekly lecture timetable
          </h2>
          <p className="text-sm text-slate-500">
            {filtered.length} session{filtered.length === 1 ? '' : 's'} scheduled
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-1 rounded-lg bg-slate-100 p-1">
          {STREAMS.map((stream) => (
            <button
              key={stream}
              type="button"
              onClick={() => setStreamFilter(stream)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                streamFilter === stream
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {stream}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {DAYS.map((day) => (
          <button
            key={day}
            type="button"
            onClick={() => setDayFilter(day)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              dayFilter === day
                ? 'border-[#4f46e5] bg-[#eef2ff] text-[#4338ca]'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {day === 'All' ? 'All days' : day}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[660px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
              <tr>
                <th className="px-5 py-3">Day</th>
                <th className="px-5 py-3">Time</th>
                <th className="px-5 py-3">Subject</th>
                <th className="px-5 py-3">Batch</th>
                <th className="px-5 py-3">Faculty</th>
                <th className="px-5 py-3">Room</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((slot) => (
                <tr key={slot.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 font-semibold text-slate-900">
                    {slot.day}
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-slate-600">
                    {slot.time}
                  </td>
                  <td className="px-5 py-3.5 font-medium text-slate-900">
                    {slot.subject}
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600">
                    {slot.batchCode} · {slot.stream}
                  </td>
                  <td className="px-5 py-3.5 text-slate-700">{slot.faculty}</td>
                  <td className="px-5 py-3.5 text-slate-600">{slot.room}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No lectures scheduled for this selection.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
