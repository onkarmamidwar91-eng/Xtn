import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import {
  AttendanceLog,
  AttendanceStatus,
  Batch,
  Student,
  TODAY_ISO,
} from '../mocks/erpData';

interface AttendancePageProps {
  batches: Batch[];
  students: Student[];
  attendance: AttendanceLog;
  initialBatchId?: string;
  onSaveAttendance: (
    dateKey: string,
    batchId: string,
    records: Record<string, AttendanceStatus>,
  ) => Promise<void>;
}

const STATUS_OPTIONS: AttendanceStatus[] = ['Present', 'Absent', 'Late'];

export function AttendancePage({
  batches,
  students,
  attendance,
  initialBatchId,
  onSaveAttendance,
}: AttendancePageProps) {
  const [selectedBatchId, setSelectedBatchId] = useState(
    initialBatchId ?? batches[0]?.id ?? '',
  );
  const [dateKey, setDateKey] = useState(TODAY_ISO);
  const [draft, setDraft] = useState<Record<string, AttendanceStatus>>({});
  const [savedNotice, setSavedNotice] = useState(false);

  const roster = students.filter((s) => s.batchId === selectedBatchId);

  useEffect(() => {
    const existing = attendance[dateKey]?.[selectedBatchId] ?? {};
    const initial: Record<string, AttendanceStatus> = {};
    for (const student of roster) {
      initial[student.id] = existing[student.id] ?? 'Present';
    }
    setDraft(initial);
    setSavedNotice(false);
  }, [selectedBatchId, dateKey, attendance, students]);

  const setStatus = (studentId: string, status: AttendanceStatus) => {
    setDraft((prev) => ({ ...prev, [studentId]: status }));
    setSavedNotice(false);
  };

  const markAllPresent = () => {
    const next: Record<string, AttendanceStatus> = {};
    for (const student of roster) {
      next[student.id] = 'Present';
    }
    setDraft(next);
    setSavedNotice(false);
  };

  const handleSave = async () => {
    await onSaveAttendance(dateKey, selectedBatchId, draft);
    setSavedNotice(true);
  };

  const counts = roster.reduce(
    (acc, s) => {
      const st = draft[s.id] ?? 'Present';
      acc[st] += 1;
      return acc;
    },
    { Present: 0, Absent: 0, Late: 0 },
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Daily attendance roll call
          </h2>
          <p className="text-sm text-slate-500">
            Present: {counts.Present} · Late: {counts.Late} · Absent:{' '}
            {counts.Absent}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={markAllPresent}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            Mark all present
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#4f46e5] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#4338ca] whitespace-nowrap"
          >
            <Check className="h-4 w-4" />
            <span>Save roll call</span>
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
          {batches.map((b) => {
            const active = selectedBatchId === b.id;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedBatchId(b.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {b.code} · {b.stream}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <label
            htmlFor="attendance-date"
            className="text-xs font-semibold text-slate-600 whitespace-nowrap"
          >
            Session date
          </label>
          <input
            id="attendance-date"
            type="date"
            value={dateKey}
            onChange={(e) => setDateKey(e.target.value)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 outline-none focus:border-[#4f46e5]"
          />
        </div>
      </div>

      {savedNotice && (
        <p
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-800"
        >
          Attendance saved for {dateKey}.
        </p>
      )}

      {/* Roll call table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
              <tr>
                <th className="px-5 py-3">Roll no</th>
                <th className="px-5 py-3">Student</th>
                <th className="px-5 py-3 text-right">Term avg</th>
                <th className="px-5 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {roster.map((student) => {
                const currentStatus = draft[student.id] ?? 'Present';
                return (
                  <tr key={student.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-slate-600">
                      {student.rollNo}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-slate-900">
                      {student.name}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums text-slate-600">
                      {student.attendanceRate}%
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1">
                        {STATUS_OPTIONS.map((option) => {
                          const selected = currentStatus === option;
                          let activeStyle = 'bg-white text-slate-900 shadow-sm';
                          if (selected && option === 'Present') {
                            activeStyle = 'bg-emerald-600 text-white';
                          } else if (selected && option === 'Absent') {
                            activeStyle = 'bg-[#dc2b53] text-white';
                          } else if (selected && option === 'Late') {
                            activeStyle = 'bg-amber-500 text-white';
                          }
                          return (
                            <button
                              key={option}
                              type="button"
                              onClick={() => setStatus(student.id, option)}
                              className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                                selected
                                  ? activeStyle
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                            >
                              {option}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                  </tr>
                );
              })}
              {roster.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No students enrolled in this batch yet.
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
