import { FormEvent, useState } from 'react';
import { Plus, Search, X } from 'lucide-react';
import { Batch, FeeStatus, Student } from '../mocks/erpData';
import { formatCurrencyINR } from '../services/erpService';

interface StudentsPageProps {
  batches: Batch[];
  students: Student[];
  initialBatchId?: string;
  onAddStudent: (input: {
    name: string;
    email: string;
    phone: string;
    guardianPhone: string;
    batchId: string;
    initialPaid: number;
  }) => Promise<void>;
}

const FEE_STATUS_STYLE: Record<FeeStatus, string> = {
  Paid: 'text-emerald-700 font-semibold',
  Partial: 'text-amber-700 font-semibold',
  Overdue: 'text-[#dc2b53] font-semibold',
};

export function StudentsPage({
  batches,
  students,
  initialBatchId,
  onAddStudent,
}: StudentsPageProps) {
  const [query, setQuery] = useState('');
  const [batchFilter, setBatchFilter] = useState<string>(initialBatchId ?? 'all');
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [guardianPhone, setGuardianPhone] = useState('');
  const [batchId, setBatchId] = useState(batches[0]?.id ?? '');
  const [initialPaid, setInitialPaid] = useState('15000');
  const [formError, setFormError] = useState('');

  const batchLookup = new Map(batches.map((b) => [b.id, b]));

  const filtered = students.filter((s) => {
    const matchesBatch = batchFilter === 'all' || s.batchId === batchFilter;
    const q = query.trim().toLowerCase();
    const matchesQuery =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.rollNo.toLowerCase().includes(q) ||
      s.email.toLowerCase().includes(q);
    return matchesBatch && matchesQuery;
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setFormError('Student name and email are required.');
      return;
    }
    setFormError('');
    await onAddStudent({
      name,
      email,
      phone: phone || '+91 90000 00000',
      guardianPhone: guardianPhone || '+91 90000 00001',
      batchId,
      initialPaid: Number(initialPaid) || 0,
    });
    setName('');
    setEmail('');
    setPhone('');
    setGuardianPhone('');
    setInitialPaid('15000');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Student directory
          </h2>
          <p className="text-sm text-slate-500">
            {filtered.length} of {students.length} students shown
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex w-fit items-center gap-2 rounded-lg bg-[#4f46e5] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#4338ca] whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4" />
          <span>Add student</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name, roll no, or email"
            className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 outline-none transition-colors focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]/15"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setBatchFilter('all')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              batchFilter === 'all'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All batches
          </button>
          {batches.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setBatchFilter(b.id)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                batchFilter === b.id
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {b.code}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
              <tr>
                <th className="px-5 py-3">Roll no</th>
                <th className="px-5 py-3">Student</th>
                <th className="px-5 py-3">Batch</th>
                <th className="px-5 py-3 text-right">Attendance</th>
                <th className="px-5 py-3 text-right">Paid / Total</th>
                <th className="px-5 py-3">Fee status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((student) => {
                const batch = batchLookup.get(student.batchId);
                return (
                  <tr key={student.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-slate-600">
                      {student.rollNo}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-900">{student.name}</p>
                      <p className="text-xs text-slate-500">{student.phone}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">
                      {batch?.code ?? student.stream}
                      <span className="text-slate-400"> · </span>
                      <span className="text-xs text-slate-500">
                        {student.stream}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums text-slate-900">
                      {student.attendanceRate}%
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums text-slate-700">
                      {formatCurrencyINR(student.feePaid)} /{' '}
                      {formatCurrencyINR(student.feeTotal)}
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <span className={FEE_STATUS_STYLE[student.feeStatus]}>
                        {student.feeStatus}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    No students match the current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Student Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-student-title"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3
                id="add-student-title"
                className="font-display text-lg font-bold text-slate-900"
              >
                New student admission
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close dialog"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Full name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Priya Deshpande"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]/15"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Email address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="priya@student.xtn.edu.in"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]/15"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Student phone
                  </label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98..."
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]/15"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Guardian phone
                  </label>
                  <input
                    type="tel"
                    value={guardianPhone}
                    onChange={(e) => setGuardianPhone(e.target.value)}
                    placeholder="+91 98..."
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]/15"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Assign batch
                  </label>
                  <select
                    value={batchId}
                    onChange={(e) => setBatchId(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]/15"
                  >
                    {batches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.code} ({b.stream})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Initial deposit (INR)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={500}
                    value={initialPaid}
                    onChange={(e) => setInitialPaid(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums outline-none focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]/15"
                  />
                </div>
              </div>

              {formError && (
                <p className="text-xs font-medium text-[#dc2b53]" role="alert">
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#4f46e5] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4338ca]"
                >
                  Enroll student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
