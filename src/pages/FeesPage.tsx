import { FormEvent, useState } from 'react';
import { X } from 'lucide-react';
import { FeeStatus, FeeTransaction, Student } from '../mocks/erpData';
import { formatCurrencyINR } from '../services/erpService';

interface FeesPageProps {
  students: Student[];
  transactions: FeeTransaction[];
  onRecordPayment: (input: {
    studentId: string;
    amount: number;
    mode: FeeTransaction['mode'];
    note: string;
  }) => Promise<void>;
}

const FILTERS: Array<'All' | FeeStatus> = ['All', 'Overdue', 'Partial', 'Paid'];

const STATUS_STYLE: Record<FeeStatus, string> = {
  Paid: 'text-emerald-700 font-semibold',
  Partial: 'text-amber-700 font-semibold',
  Overdue: 'text-[#dc2b53] font-semibold',
};

export function FeesPage({
  students,
  transactions,
  onRecordPayment,
}: FeesPageProps) {
  const [filter, setFilter] = useState<'All' | FeeStatus>('All');
  const [activeStudent, setActiveStudent] = useState<Student | null>(null);
  const [amount, setAmount] = useState('');
  const [mode, setMode] = useState<FeeTransaction['mode']>('UPI');
  const [note, setNote] = useState('');

  const filteredStudents =
    filter === 'All'
      ? students
      : students.filter((s) => s.feeStatus === filter);

  const openPayment = (student: Student) => {
    setActiveStudent(student);
    setAmount(String(Math.max(0, student.feeTotal - student.feePaid)));
    setMode('UPI');
    setNote('');
  };

  const handlePayment = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeStudent) return;
    const numericAmount = Number(amount);
    if (!numericAmount || numericAmount <= 0) return;
    await onRecordPayment({
      studentId: activeStudent.id,
      amount: numericAmount,
      mode,
      note,
    });
    setActiveStudent(null);
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900">
            Fee ledger &amp; receipts
          </h2>
          <p className="text-sm text-slate-500">
            Record installment payments and review transaction receipts.
          </p>
        </div>

        <div className="inline-flex w-fit items-center gap-1 rounded-lg bg-slate-100 p-1">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                filter === f
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Student fee balances */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
              <tr>
                <th className="px-5 py-3">Roll no</th>
                <th className="px-5 py-3">Student</th>
                <th className="px-5 py-3 text-right">Annual fee</th>
                <th className="px-5 py-3 text-right">Paid</th>
                <th className="px-5 py-3 text-right">Balance</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredStudents.map((s) => {
                const balance = Math.max(0, s.feeTotal - s.feePaid);
                return (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-slate-600">
                      {s.rollNo}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-900">{s.name}</p>
                      <p className="text-xs text-slate-500">{s.stream}</p>
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums text-slate-700">
                      {formatCurrencyINR(s.feeTotal)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums text-slate-700">
                      {formatCurrencyINR(s.feePaid)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs font-semibold tabular-nums text-slate-900">
                      {formatCurrencyINR(balance)}
                    </td>
                    <td className="px-5 py-3.5 text-xs">
                      <span className={STATUS_STYLE[s.feeStatus]}>
                        {s.feeStatus}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {balance > 0 ? (
                        <button
                          type="button"
                          onClick={() => openPayment(s)}
                          className="rounded-lg bg-[#eef2ff] px-3 py-1.5 text-xs font-semibold text-[#4338ca] hover:bg-indigo-100 whitespace-nowrap"
                        >
                          Record payment
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">Settled</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction History */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-4">
          <h3 className="font-display text-base font-bold text-slate-900">
            Receipt history
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left text-sm">
            <thead className="border-b border-slate-100 bg-slate-50 text-xs font-medium text-slate-500">
              <tr>
                <th className="px-5 py-3">Receipt no</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Student</th>
                <th className="px-5 py-3">Mode</th>
                <th className="px-5 py-3">Note</th>
                <th className="px-5 py-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {transactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3 font-mono text-xs tabular-nums text-slate-600">
                    {tx.receiptNo}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs tabular-nums text-slate-600">
                    {tx.date}
                  </td>
                  <td className="px-5 py-3 font-medium text-slate-900">
                    {tx.studentName}
                  </td>
                  <td className="px-5 py-3 text-slate-600">{tx.mode}</td>
                  <td className="px-5 py-3 text-slate-500">{tx.note}</td>
                  <td className="px-5 py-3 text-right font-mono text-xs font-semibold tabular-nums text-slate-900">
                    {formatCurrencyINR(tx.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Payment Modal */}
      {activeStudent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-slate-900">
                Record fee payment
              </h3>
              <button
                type="button"
                onClick={() => setActiveStudent(null)}
                aria-label="Close dialog"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              {activeStudent.name} · Balance:{' '}
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                {formatCurrencyINR(activeStudent.feeTotal - activeStudent.feePaid)}
              </span>
            </p>

            <form onSubmit={handlePayment} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Amount (INR)
                </label>
                <input
                  type="number"
                  min={1}
                  max={activeStudent.feeTotal - activeStudent.feePaid}
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm tabular-nums outline-none focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]/15"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Payment mode
                </label>
                <select
                  value={mode}
                  onChange={(e) =>
                    setMode(e.target.value as FeeTransaction['mode'])
                  }
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#4f46e5]"
                >
                  <option value="UPI">UPI</option>
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Card">Card</option>
                  <option value="Cash">Cash</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Note (optional)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Term 2 installment"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#4f46e5]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveStudent(null)}
                  className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-[#4f46e5] px-4 py-2 text-sm font-semibold text-white hover:bg-[#4338ca]"
                >
                  Save receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
