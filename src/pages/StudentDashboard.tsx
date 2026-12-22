import { useState } from 'react';
import {
  ClipboardCheck,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  LogOut,
  Wallet,
} from 'lucide-react';
import { MR } from '../config/mr';
import { StudentTab } from '../config/site';
import {
  AttendanceMap,
  Batch,
  FeeTransaction,
  StudentRecord,
  StudyMaterial,
} from '../mocks/erpData';
import { formatINR } from '../services/erpService';

interface StudentDashboardProps {
  student: StudentRecord;
  batch: Batch | undefined;
  attendance: AttendanceMap;
  materials: StudyMaterial[];
  transactions: FeeTransaction[];
  onLogout: () => void;
}

const STUDENT_NAV: Array<{ id: StudentTab; label: string; icon: typeof ClipboardCheck }> = [
  { id: 'attendance', label: MR.studentNav.attendance, icon: ClipboardCheck },
  { id: 'materials', label: MR.studentNav.materials, icon: FileText },
  { id: 'fees', label: MR.studentNav.fees, icon: Wallet },
];

export function StudentDashboard({
  student,
  batch,
  attendance,
  materials,
  transactions,
  onLogout,
}: StudentDashboardProps) {
  const [tab, setTab] = useState<StudentTab>('attendance');

  // Compute day-by-day attendance history for this student
  const history = Object.entries(attendance)
    .map(([dateIso, batchesMap]) => ({
      dateIso,
      status: batchesMap[student.batchId]?.[student.id],
    }))
    .filter((entry): entry is { dateIso: string; status: 'present' | 'absent' } =>
      Boolean(entry.status),
    )
    .sort((a, b) => b.dateIso.localeCompare(a.dateIso));

  const presentCount = history.filter((h) => h.status === 'present').length;
  const absentCount = history.filter((h) => h.status === 'absent').length;
  const percentage =
    history.length > 0 ? Math.round((presentCount / history.length) * 100) : 0;

  const studentMaterials = materials.filter((m) => m.batchId === student.batchId);
  const studentTx = transactions.filter((t) => t.studentId === student.id);
  const dueAmount = Math.max(0, student.feeTotal - student.feePaid);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#4f46e5] text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-display text-base font-bold text-[#252175] whitespace-nowrap">
                {student.name}
              </p>
              <p className="truncate text-xs text-slate-500 whitespace-nowrap">
                {student.rollNo} · {batch?.label ?? student.grade}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <LogOut className="h-4 w-4" />
            <span>{MR.common.logout}</span>
          </button>
        </div>

        <nav
          aria-label="विद्यार्थी नेव्हिगेशन"
          className="border-t border-slate-100 bg-white"
        >
          <div className="mx-auto flex max-w-5xl items-center gap-1 overflow-x-auto px-4 py-2 sm:px-6">
            {STUDENT_NAV.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#eef2ff] text-[#4338ca]'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        {/* 1. ATTENDANCE LEDGER */}
        {tab === 'attendance' && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-sm font-medium text-slate-500">
                  {MR.student.overallAttendance}
                </p>
                <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[#4f46e5]">
                  {percentage}%
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-sm font-medium text-slate-500">
                  {MR.student.daysPresent}
                </p>
                <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-emerald-700">
                  {presentCount}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-sm font-medium text-slate-500">
                  {MR.student.daysAbsent}
                </p>
                <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[#dc2b53]">
                  {absentCount}
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="border-b border-slate-200 px-5 py-4">
                <h2 className="font-display text-base font-bold text-slate-900">
                  {MR.student.dayByDayLog}
                </h2>
              </div>
              <div className="divide-y divide-slate-100">
                {history.map((entry) => (
                  <div
                    key={entry.dateIso}
                    className="flex items-center justify-between px-5 py-3.5 text-sm"
                  >
                    <span className="font-mono tabular-nums text-slate-700">
                      {entry.dateIso}
                    </span>
                    <span
                      className={`font-semibold ${
                        entry.status === 'present'
                          ? 'text-emerald-700'
                          : 'text-[#dc2b53]'
                      }`}
                    >
                      {entry.status === 'present'
                        ? MR.teacher.present
                        : MR.teacher.absent}
                    </span>
                  </div>
                ))}
                {history.length === 0 && (
                  <p className="px-5 py-10 text-center text-sm text-slate-500">
                    {MR.common.empty}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 2. STUDY MATERIAL REPOSITORY */}
        {tab === 'materials' && (
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900">
                {MR.student.materialsHeading}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {MR.student.materialsSubheading}
              </p>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="divide-y divide-slate-100">
                {studentMaterials.map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900">{m.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {m.subject} · {m.uploadedBy} ·{' '}
                        <span className="font-mono tabular-nums">{m.uploadedAt}</span>
                      </p>
                    </div>

                    <div className="shrink-0">
                      {m.sourceType === 'drive' && m.driveUrl ? (
                        <a
                          href={m.driveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#eef2ff] px-4 py-2 text-xs font-semibold text-[#4338ca] hover:bg-indigo-100 whitespace-nowrap"
                        >
                          <ExternalLink className="h-4 w-4" />
                          <span>Google Drive {MR.common.open}</span>
                        </a>
                      ) : m.fileDataUrl ? (
                        <a
                          href={m.fileDataUrl}
                          download={m.fileName ?? 'notes'}
                          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg bg-[#4f46e5] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4338ca] whitespace-nowrap"
                        >
                          <Download className="h-4 w-4" />
                          <span>{MR.common.download}</span>
                        </a>
                      ) : (
                        <span className="text-xs font-medium text-slate-500">
                          {m.fileName ?? 'PDF'} ({m.fileSizeKb ?? 0} KB)
                        </span>
                      )}
                    </div>
                  </div>
                ))}
                {studentMaterials.length === 0 && (
                  <p className="px-5 py-10 text-center text-sm text-slate-500">
                    {MR.student.noMaterialsForBatch}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 3. FEE STATUS PANEL */}
        {tab === 'fees' && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-sm font-medium text-slate-500">
                  {MR.student.totalFee}
                </p>
                <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-slate-900">
                  {formatINR(student.feeTotal)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-sm font-medium text-slate-500">
                  {MR.student.paidFee}
                </p>
                <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-emerald-700">
                  {formatINR(student.feePaid)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-sm font-medium text-slate-500">
                  {MR.student.dueFee}
                </p>
                <p
                  className={`mt-2 font-mono text-2xl font-semibold tabular-nums ${
                    dueAmount > 0 ? 'text-[#dc2b53]' : 'text-emerald-700'
                  }`}
                >
                  {formatINR(dueAmount)}
                </p>
                {dueAmount > 0 && (
                  <p className="mt-1 text-xs text-slate-500">
                    {MR.student.nextDeadline}:{' '}
                    <span className="font-mono tabular-nums">{student.dueDate}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="border-b border-slate-200 px-5 py-4">
                <h2 className="font-display text-base font-bold text-slate-900">
                  {MR.student.transactionHistory}
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[540px] text-left text-sm">
                  <thead className="border-b border-slate-100 bg-slate-50 text-xs font-semibold text-slate-500">
                    <tr>
                      <th className="px-5 py-3">{MR.student.receiptNo}</th>
                      <th className="px-5 py-3">{MR.common.date}</th>
                      <th className="px-5 py-3">{MR.common.mode}</th>
                      <th className="px-5 py-3">{MR.common.note}</th>
                      <th className="px-5 py-3 text-right">{MR.common.amount}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {studentTx.map((tx) => (
                      <tr key={tx.id}>
                        <td className="px-5 py-3 font-mono text-xs tabular-nums text-slate-600">
                          {tx.receiptNo}
                        </td>
                        <td className="px-5 py-3 font-mono text-xs tabular-nums text-slate-600">
                          {tx.date}
                        </td>
                        <td className="px-5 py-3 text-slate-700">{tx.mode}</td>
                        <td className="px-5 py-3 text-slate-600">{tx.note}</td>
                        <td className="px-5 py-3 text-right font-mono text-xs font-semibold tabular-nums text-slate-900">
                          {formatINR(tx.amount)}
                        </td>
                      </tr>
                    ))}
                    {studentTx.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-5 py-8 text-center text-sm text-slate-500"
                        >
                          {MR.student.noTransactions}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
