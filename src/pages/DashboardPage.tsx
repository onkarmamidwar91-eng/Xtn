import { ArrowRight } from 'lucide-react';
import { ErpRoute } from '../config/site';
import {
  AttendanceLog,
  Batch,
  FeeTransaction,
  Student,
  TODAY_ISO,
} from '../mocks/erpData';
import { formatCurrencyINR } from '../services/erpService';
import { PortalImage } from '../components/PortalImage';

interface DashboardPageProps {
  batches: Batch[];
  students: Student[];
  transactions: FeeTransaction[];
  attendance: AttendanceLog;
  onNavigate: (route: ErpRoute, batchId?: string) => void;
}

export function DashboardPage({
  batches,
  students,
  transactions,
  attendance,
  onNavigate,
}: DashboardPageProps) {
  const totalFeeTarget = students.reduce((sum, s) => sum + s.feeTotal, 0);
  const totalFeeCollected = students.reduce((sum, s) => sum + s.feePaid, 0);
  const pendingFees = Math.max(0, totalFeeTarget - totalFeeCollected);
  const overdueCount = students.filter((s) => s.feeStatus === 'Overdue').length;

  const todayMap = attendance[TODAY_ISO] ?? {};
  const todayRecords = Object.values(todayMap).flatMap((batchMap) =>
    Object.values(batchMap),
  );
  const presentToday = todayRecords.filter(
    (s) => s === 'Present' || s === 'Late',
  ).length;
  const attendancePct =
    todayRecords.length > 0
      ? Math.round((presentToday / todayRecords.length) * 100)
      : 0;

  const kpis = [
    {
      label: 'Enrolled students',
      value: String(students.length),
      detail: `Across ${batches.length} active batches`,
    },
    {
      label: 'Attendance today',
      value: `${attendancePct}%`,
      detail: `${presentToday} of ${todayRecords.length} marked present or late`,
    },
    {
      label: 'Fees collected',
      value: formatCurrencyINR(totalFeeCollected),
      detail: `Of ${formatCurrencyINR(totalFeeTarget)} total tuition`,
    },
    {
      label: 'Pending balance',
      value: formatCurrencyINR(pendingFees),
      detail: `${overdueCount} overdue student accounts`,
    },
  ];

  return (
    <div className="space-y-8">
      {/* KPI Row */}
      <section aria-label="Key metrics">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((kpi) => (
            <div
              key={kpi.label}
              className="rounded-xl border border-slate-200 bg-white p-5"
            >
              <p className="text-xs font-medium text-slate-500">{kpi.label}</p>
              <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900">
                {kpi.value}
              </p>
              <p className="mt-1 text-xs text-slate-500">{kpi.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Active Batches */}
      <section aria-label="Active batches">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">
              Active batches
            </h2>
            <p className="text-sm text-slate-500">
              Jump directly to roll call or student rosters for each stream.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('batches')}
            className="inline-flex items-center gap-1 text-sm font-medium text-[#4f46e5] hover:text-[#4338ca] whitespace-nowrap shrink-0"
          >
            <span>View all</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid gap-5 md:grid-cols-3">
          {batches.map((batch) => {
            const pct = Math.min(
              100,
              Math.round((batch.enrolled / batch.capacity) * 100),
            );
            return (
              <article
                key={batch.id}
                className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white"
              >
                <div className="aspect-[16/9] w-full overflow-hidden bg-slate-100">
                  <PortalImage
                    src={batch.imageUrl}
                    alt={`${batch.stream} classroom`}
                    fallbackTitle={batch.code}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-xs text-slate-500">
                    {batch.code} · {batch.stream} · {batch.grade}
                  </p>
                  <h3 className="mt-1 font-display text-base font-bold text-slate-900">
                    {batch.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-600">{batch.faculty}</p>

                  <div className="mt-4">
                    <div className="flex justify-between text-xs text-slate-600">
                      <span>Seat occupancy</span>
                      <span className="font-mono tabular-nums text-slate-900">
                        {batch.enrolled}/{batch.capacity}
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-[#4f46e5]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => onNavigate('attendance', batch.id)}
                      className="flex-1 rounded-lg bg-[#eef2ff] px-3 py-2 text-xs font-semibold text-[#4338ca] transition-colors hover:bg-indigo-100 whitespace-nowrap"
                    >
                      Take attendance
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate('students', batch.id)}
                      className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap"
                    >
                      Roster
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Recent Fee Receipts & Follow-up */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-8">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="font-display text-base font-bold text-slate-900">
              Recent fee receipts
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('fees')}
              className="text-xs font-semibold text-[#4f46e5] hover:text-[#4338ca] whitespace-nowrap"
            >
              Open ledger
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-sm">
              <thead className="border-b border-slate-100 bg-slate-50 text-xs font-medium text-slate-500">
                <tr>
                  <th className="px-5 py-3">Receipt</th>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Batch</th>
                  <th className="px-5 py-3">Mode</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.slice(0, 5).map((tx) => (
                  <tr key={tx.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3 font-mono text-xs tabular-nums text-slate-600">
                      {tx.receiptNo}
                    </td>
                    <td className="px-5 py-3 font-medium text-slate-900">
                      {tx.studentName}
                    </td>
                    <td className="px-5 py-3 text-slate-600">{tx.batchCode}</td>
                    <td className="px-5 py-3 text-slate-600">{tx.mode}</td>
                    <td className="px-5 py-3 text-right font-mono font-medium tabular-nums text-slate-900">
                      {formatCurrencyINR(tx.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white lg:col-span-4">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-display text-base font-bold text-slate-900">
              Pending follow-ups
            </h2>
            <p className="text-xs text-slate-500">
              Students with overdue fee balances
            </p>
          </div>
          <div className="divide-y divide-slate-100">
            {students
              .filter((s) => s.feeStatus === 'Overdue')
              .map((student) => (
                <div
                  key={student.id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                      {student.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {student.rollNo} · {student.stream}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-mono text-sm font-semibold tabular-nums text-[#dc2b53]">
                      {formatCurrencyINR(student.feeTotal - student.feePaid)}
                    </p>
                    <button
                      type="button"
                      onClick={() => onNavigate('fees')}
                      className="text-xs font-medium text-[#4f46e5] hover:underline"
                    >
                      Record
                    </button>
                  </div>
                </div>
              ))}
            {overdueCount === 0 && (
              <p className="px-5 py-8 text-center text-sm text-slate-500">
                No overdue balances remaining.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
