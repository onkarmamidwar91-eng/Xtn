import { ChangeEvent, FormEvent, useEffect, useState } from 'react';
import {
  Bell,
  Check,
  ClipboardCheck,
  Copy,
  ExternalLink,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Link2,
  LogOut,
  MessageSquare,
  Send,
  Trash2,
  Upload,
  Wallet,
} from 'lucide-react';
import { MR } from '../config/mr';
import { GRADES, SUBJECTS, TeacherTab } from '../config/site';
import {
  ABSENCE_ALERT_TEMPLATE_PREVIEW,
  buildWhatsAppHref,
  FEE_DUE_TEMPLATE_PREVIEW,
} from '../config/whatsappTemplates';
import {
  AttendanceMap,
  Batch,
  BinaryAttendance,
  MaterialSourceType,
  StudentRecord,
  StudyMaterial,
  TODAY_ISO,
  WhatsAppNotificationLog,
} from '../mocks/erpData';
import {
  formatINR,
  isValidDriveUrl,
  UserSession,
} from '../services/erpService';

interface TeacherDashboardProps {
  session: UserSession;
  batches: Batch[];
  students: StudentRecord[];
  attendance: AttendanceMap;
  materials: StudyMaterial[];
  logs: WhatsAppNotificationLog[];
  onLogout: () => void;
  onSubmitAttendance: (
    dateIso: string,
    batch: Batch,
    records: Record<string, BinaryAttendance>,
    batchStudents: StudentRecord[],
  ) => number;
  onAddMaterial: (input: Omit<StudyMaterial, 'id' | 'uploadedAt'>) => void;
  onDeleteMaterial: (id: string) => void;
  onSendFeeReminders: (targets: StudentRecord[]) => number;
}

const NAV_ITEMS: Array<{ id: TeacherTab; label: string; icon: typeof LayoutDashboard }> = [
  { id: 'dashboard', label: MR.teacherNav.dashboard, icon: LayoutDashboard },
  { id: 'attendance', label: MR.teacherNav.attendance, icon: ClipboardCheck },
  { id: 'materials', label: MR.teacherNav.materials, icon: FileText },
  { id: 'fees', label: MR.teacherNav.fees, icon: Wallet },
  { id: 'messages', label: MR.teacherNav.messages, icon: MessageSquare },
];

export function TeacherDashboard({
  session,
  batches,
  students,
  attendance,
  materials,
  logs,
  onLogout,
  onSubmitAttendance,
  onAddMaterial,
  onDeleteMaterial,
  onSendFeeReminders,
}: TeacherDashboardProps) {
  const [tab, setTab] = useState<TeacherTab>('dashboard');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Attendance state
  const [attBatchId, setAttBatchId] = useState(batches[0]?.id ?? '');
  const [attDate, setAttDate] = useState(TODAY_ISO);
  const [attDraft, setAttDraft] = useState<Record<string, BinaryAttendance>>({});
  const [attNotice, setAttNotice] = useState('');

  // Materials state
  const [matTitle, setMatTitle] = useState('');
  const [matGrade, setMatGrade] = useState<string>(GRADES[3]);
  const [matSubject, setMatSubject] = useState<string>(SUBJECTS[0]);
  const [matBatchId, setMatBatchId] = useState(batches[0]?.id ?? '');
  const [matSource, setMatSource] = useState<MaterialSourceType>('drive');
  const [matDriveUrl, setMatDriveUrl] = useState('');
  const [matFile, setMatFile] = useState<{
    name: string;
    mime: string;
    sizeKb: number;
    dataUrl?: string;
  } | null>(null);
  const [matError, setMatError] = useState('');
  const [matNotice, setMatNotice] = useState('');

  // Fees state
  const [feeBatchFilter, setFeeBatchFilter] = useState<string>('all');
  const [feeNotice, setFeeNotice] = useState('');

  const batchMap = new Map(batches.map((b) => [b.id, b]));
  const selectedAttBatch = batchMap.get(attBatchId) ?? batches[0];
  const attStudents = students.filter((s) => s.batchId === selectedAttBatch?.id);

  useEffect(() => {
    const existing = attendance[attDate]?.[attBatchId] ?? {};
    const next: Record<string, BinaryAttendance> = {};
    for (const s of attStudents) {
      next[s.id] = existing[s.id] ?? 'present';
    }
    setAttDraft(next);
    setAttNotice('');
  }, [attBatchId, attDate, attendance]);

  // Metrics
  const todayMap = attendance[TODAY_ISO] ?? {};
  const pendingAttendanceBatches = batches.filter((b) => !todayMap[b.id]);

  const handleCopy = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleSaveAttendance = () => {
    if (!selectedAttBatch) return;
    const absentCount = onSubmitAttendance(
      attDate,
      selectedAttBatch,
      attDraft,
      attStudents,
    );
    if (absentCount > 0) {
      setAttNotice(
        `${MR.teacher.attendanceSuccessPrefix} ${absentCount} ${MR.teacher.absenceSentSuffix}`,
      );
    } else {
      setAttNotice(
        `${MR.teacher.attendanceSuccessPrefix} ${MR.teacher.allPresentNotice}`,
      );
    }
  };

  const handleFilePick = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    if (file.size <= 1_500_000) {
      const reader = new FileReader();
      reader.onload = () => {
        setMatFile({
          name: file.name,
          mime: file.type,
          sizeKb,
          dataUrl: typeof reader.result === 'string' ? reader.result : undefined,
        });
      };
      reader.readAsDataURL(file);
    } else {
      setMatFile({ name: file.name, mime: file.type, sizeKb });
    }
    setMatError('');
  };

  const handlePublishMaterial = (e: FormEvent) => {
    e.preventDefault();
    if (!matTitle.trim()) {
      setMatError(MR.teacher.materialValidation);
      return;
    }
    if (matSource === 'drive' && !isValidDriveUrl(matDriveUrl)) {
      setMatError(MR.teacher.materialValidation);
      return;
    }
    if (matSource === 'file' && !matFile) {
      setMatError(MR.teacher.materialValidation);
      return;
    }

    onAddMaterial({
      title: matTitle.trim(),
      grade: matGrade,
      subject: matSubject,
      batchId: matBatchId,
      sourceType: matSource,
      driveUrl: matSource === 'drive' ? matDriveUrl.trim() : undefined,
      fileName: matSource === 'file' ? matFile?.name : undefined,
      fileMime: matSource === 'file' ? matFile?.mime : undefined,
      fileSizeKb: matSource === 'file' ? matFile?.sizeKb : undefined,
      fileDataUrl: matSource === 'file' ? matFile?.dataUrl : undefined,
      uploadedBy: session.name,
    });

    setMatTitle('');
    setMatDriveUrl('');
    setMatFile(null);
    setMatError('');
    setMatNotice(MR.teacher.materialSuccess);
  };

  const feeStudents = students.filter((s) =>
    feeBatchFilter === 'all' ? true : s.batchId === feeBatchFilter,
  );
  const pendingFeeStudents = feeStudents.filter((s) => s.feeTotal > s.feePaid);
  const totalPendingAmount = pendingFeeStudents.reduce(
    (sum, s) => sum + (s.feeTotal - s.feePaid),
    0,
  );

  const handleSingleReminder = (student: StudentRecord) => {
    const sent = onSendFeeReminders([student]);
    if (sent > 0) {
      setFeeNotice(`${student.name} ${MR.teacher.reminderSentSingle}`);
    }
  };

  const handleBatchReminder = () => {
    const sent = onSendFeeReminders(pendingFeeStudents);
    if (sent > 0) {
      setFeeNotice(`${sent} ${MR.teacher.reminderSentBatch}`);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      {/* Flat Top Header (single row, fast 1-click navigation) */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#4f46e5] text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-display text-base font-bold text-[#252175] whitespace-nowrap">
                {MR.brand.name}
              </p>
              <p className="hidden text-xs text-slate-500 sm:block whitespace-nowrap">
                {session.name} · {MR.teacher.welcome}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0"
          >
            <LogOut className="h-4 w-4" />
            <span>{MR.common.logout}</span>
          </button>
        </div>

        {/* Streamlined Flat Nav Bar (1-click access to every teacher module) */}
        <nav
          aria-label="शिक्षक नेव्हिगेशन"
          className="border-t border-slate-100 bg-white"
        >
          <div className="mx-auto flex max-w-6xl items-center gap-1 overflow-x-auto px-4 py-2 sm:px-6">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex min-h-[42px] items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#eef2ff] text-[#4338ca]'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                  {item.id === 'messages' && logs.length > 0 && (
                    <span className="font-mono text-xs tabular-nums text-slate-500">
                      ({logs.length})
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {/* 1. DASHBOARD SUMMARY */}
        {tab === 'dashboard' && (
          <div className="space-y-8">
            <section className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-sm font-medium text-slate-500">
                  {MR.teacher.todaysBatches}
                </p>
                <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-slate-900">
                  {batches.length}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-sm font-medium text-slate-500">
                  {MR.teacher.pendingAttendance}
                </p>
                <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[#dc2b53]">
                  {pendingAttendanceBatches.length}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-sm font-medium text-slate-500">
                  {MR.teacher.recentUploads}
                </p>
                <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[#4f46e5]">
                  {materials.length}
                </p>
              </div>
            </section>

            {/* Quick Action Buttons (Large Touch Surfaces) */}
            <section className="grid gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => setTab('attendance')}
                className="flex min-h-[60px] items-center justify-center gap-2.5 rounded-xl bg-[#4f46e5] px-5 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-[#4338ca]"
              >
                <ClipboardCheck className="h-5 w-5" />
                <span>{MR.teacher.quickAttendance}</span>
              </button>
              <button
                type="button"
                onClick={() => setTab('materials')}
                className="flex min-h-[60px] items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50"
              >
                <Upload className="h-5 w-5 text-[#4f46e5]" />
                <span>{MR.teacher.quickUpload}</span>
              </button>
              <button
                type="button"
                onClick={() => setTab('fees')}
                className="flex min-h-[60px] items-center justify-center gap-2.5 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-50"
              >
                <Bell className="h-5 w-5 text-[#f03d65]" />
                <span>{MR.teacher.quickFees}</span>
              </button>
            </section>

            {/* Today's Batches */}
            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="border-b border-slate-200 px-5 py-4">
                <h2 className="font-display text-base font-bold text-slate-900">
                  {MR.teacher.todaySchedule}
                </h2>
                <p className="text-xs text-slate-500 font-mono tabular-nums">
                  {TODAY_ISO}
                </p>
              </div>
              <div className="divide-y divide-slate-100">
                {batches.map((b) => {
                  const marked = Boolean(todayMap[b.id]);
                  const count = students.filter((s) => s.batchId === b.id).length;
                  return (
                    <div
                      key={b.id}
                      className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">{b.label}</p>
                        <p className="text-xs text-slate-500">
                          {b.code} · {b.timing} · {b.room} · {count} विद्यार्थी
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span
                          className={`text-xs font-semibold ${
                            marked ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {marked
                            ? MR.teacher.attendanceSaved
                            : MR.teacher.attendancePending}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setAttBatchId(b.id);
                            setAttDate(TODAY_ISO);
                            setTab('attendance');
                          }}
                          className="min-h-[42px] rounded-lg bg-[#eef2ff] px-4 py-2 text-xs font-semibold text-[#4338ca] hover:bg-indigo-100 whitespace-nowrap"
                        >
                          {MR.teacher.quickAttendance}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* 2. ATTENDANCE (Binary Present / Absent + instant Marathi WhatsApp Absence Alert) */}
        {tab === 'attendance' && (
          <div className="space-y-6">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div className="flex flex-wrap items-center gap-2">
                {batches.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setAttBatchId(b.id)}
                    className={`min-h-[44px] rounded-lg border px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                      attBatchId === b.id
                        ? 'border-[#4f46e5] bg-[#eef2ff] text-[#4338ca]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {b.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <label
                  htmlFor="teacher-att-date"
                  className="text-sm font-medium text-slate-600 whitespace-nowrap"
                >
                  {MR.common.date}
                </label>
                <input
                  id="teacher-att-date"
                  type="date"
                  value={attDate}
                  onChange={(e) => setAttDate(e.target.value)}
                  className="min-h-[44px] rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-sm text-slate-900 outline-none focus:border-[#4f46e5]"
                />
              </div>
            </div>

            {attNotice && (
              <div
                role="status"
                className="flex flex-col justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900 sm:flex-row sm:items-center"
              >
                <span>{attNotice}</span>
                <button
                  type="button"
                  onClick={() => setTab('messages')}
                  className="text-xs font-semibold text-emerald-800 underline whitespace-nowrap"
                >
                  {MR.teacherNav.messages}
                </button>
              </div>
            )}

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="flex flex-col justify-between gap-3 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
                <div>
                  <h2 className="font-display text-base font-bold text-slate-900">
                    {selectedAttBatch?.label}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {MR.teacher.present}:{' '}
                    <span className="font-mono tabular-nums font-semibold text-emerald-700">
                      {attStudents.filter((s) => (attDraft[s.id] ?? 'present') === 'present').length}
                    </span>{' '}
                    · {MR.teacher.absent}:{' '}
                    <span className="font-mono tabular-nums font-semibold text-[#dc2b53]">
                      {attStudents.filter((s) => attDraft[s.id] === 'absent').length}
                    </span>
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const next: Record<string, BinaryAttendance> = {};
                    for (const s of attStudents) next[s.id] = 'present';
                    setAttDraft(next);
                  }}
                  className="min-h-[42px] w-fit rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                >
                  {MR.teacher.markAllPresent}
                </button>
              </div>

              <div className="divide-y divide-slate-100">
                {attStudents.map((s) => {
                  const status = attDraft[s.id] ?? 'present';
                  return (
                    <div
                      key={s.id}
                      className="flex flex-col justify-between gap-3 px-5 py-3.5 sm:flex-row sm:items-center"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">{s.name}</p>
                        <p className="text-xs text-slate-500">
                          <span className="font-mono tabular-nums">{s.rollNo}</span> ·{' '}
                          {MR.common.parentMobile}:{' '}
                          <span className="font-mono tabular-nums">{s.parentPhone}</span>
                        </p>
                      </div>

                      <div className="grid grid-cols-2 gap-2 sm:w-56">
                        <button
                          type="button"
                          onClick={() =>
                            setAttDraft((prev) => ({ ...prev, [s.id]: 'present' }))
                          }
                          className={`min-h-[46px] rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                            status === 'present'
                              ? 'bg-emerald-600 text-white'
                              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {MR.teacher.present}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setAttDraft((prev) => ({ ...prev, [s.id]: 'absent' }))
                          }
                          className={`min-h-[46px] rounded-lg px-4 py-2 text-sm font-semibold transition-colors ${
                            status === 'absent'
                              ? 'bg-[#dc2b53] text-white'
                              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {MR.teacher.absent}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-slate-200 bg-slate-50 px-5 py-4">
                <button
                  type="button"
                  onClick={handleSaveAttendance}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#4f46e5] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#4338ca] sm:w-auto"
                >
                  <Check className="h-4 w-4" />
                  <span>{MR.teacher.submitAttendance}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* 3. CURRICULUM DISTRIBUTION (PDF/Image Upload + Google Drive Links) */}
        {tab === 'materials' && (
          <div className="grid gap-6 lg:grid-cols-12">
            <form
              onSubmit={handlePublishMaterial}
              className="h-fit space-y-4 rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5"
            >
              <h2 className="font-display text-base font-bold text-slate-900">
                {MR.teacher.materialAddTitle}
              </h2>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  {MR.teacher.materialNameLabel}
                </label>
                <input
                  type="text"
                  value={matTitle}
                  onChange={(e) => setMatTitle(e.target.value)}
                  placeholder={MR.teacher.materialNamePlaceholder}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#4f46e5]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    {MR.common.grade}
                  </label>
                  <select
                    value={matGrade}
                    onChange={(e) => setMatGrade(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm outline-none focus:border-[#4f46e5]"
                  >
                    {GRADES.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    {MR.common.batch}
                  </label>
                  <select
                    value={matBatchId}
                    onChange={(e) => setMatBatchId(e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-sm outline-none focus:border-[#4f46e5]"
                  >
                    {batches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.code}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  {MR.common.subject}
                </label>
                <select
                  value={matSubject}
                  onChange={(e) => setMatSubject(e.target.value)}
                  className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-[#4f46e5]"
                >
                  {SUBJECTS.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <p className="text-sm font-medium text-slate-700">
                  {MR.teacher.materialTypeLabel}
                </p>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setMatSource('drive')}
                    className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold ${
                      matSource === 'drive'
                        ? 'border-[#4f46e5] bg-[#eef2ff] text-[#4338ca]'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    <Link2 className="h-4 w-4 shrink-0" />
                    <span>Drive लिंक</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMatSource('file')}
                    className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold ${
                      matSource === 'file'
                        ? 'border-[#4f46e5] bg-[#eef2ff] text-[#4338ca]'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    <Upload className="h-4 w-4 shrink-0" />
                    <span>PDF / इमेज</span>
                  </button>
                </div>
              </div>

              {matSource === 'drive' ? (
                <div>
                  <label className="block text-sm font-medium text-slate-700">
                    {MR.teacher.driveUrlLabel}
                  </label>
                  <input
                    type="url"
                    value={matDriveUrl}
                    onChange={(e) => setMatDriveUrl(e.target.value)}
                    placeholder={MR.teacher.driveUrlPlaceholder}
                    className="mt-1.5 min-h-[44px] w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#4f46e5]"
                  />
                </div>
              ) : (
                <div>
                  <label className="flex min-h-[84px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-4 text-center text-sm text-slate-600 transition-colors hover:border-[#4f46e5] hover:bg-[#eef2ff]/40">
                    <Upload className="h-5 w-5 text-[#4f46e5]" />
                    <span className="font-medium">{MR.teacher.chooseFile}</span>
                    {matFile && (
                      <span className="text-xs text-slate-500">
                        {MR.teacher.fileSelected} {matFile.name} ({matFile.sizeKb} KB)
                      </span>
                    )}
                    <input
                      type="file"
                      accept=".pdf,image/*"
                      onChange={handleFilePick}
                      className="sr-only"
                    />
                  </label>
                </div>
              )}

              {matError && (
                <p className="text-xs font-medium text-[#dc2b53]" role="alert">
                  {matError}
                </p>
              )}
              {matNotice && (
                <p className="text-xs font-medium text-emerald-700" role="status">
                  {matNotice}
                </p>
              )}

              <button
                type="submit"
                className="min-h-[48px] w-full rounded-xl bg-[#4f46e5] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#4338ca]"
              >
                {MR.teacher.publishMaterial}
              </button>
            </form>

            {/* Published List */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white lg:col-span-7">
              <div className="border-b border-slate-200 px-5 py-4">
                <h2 className="font-display text-base font-bold text-slate-900">
                  {MR.teacher.publishedList} ({materials.length})
                </h2>
              </div>
              <div className="divide-y divide-slate-100">
                {materials.map((m) => {
                  const batch = batchMap.get(m.batchId);
                  return (
                    <div
                      key={m.id}
                      className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900">{m.title}</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {m.grade} · {m.subject} · {batch?.code ?? m.batchId} ·{' '}
                          <span className="font-mono tabular-nums">{m.uploadedAt}</span>
                        </p>
                        {m.fileName && (
                          <p className="mt-0.5 text-xs text-slate-600">
                            {m.fileName} ({m.fileSizeKb} KB)
                          </p>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        {m.sourceType === 'drive' && m.driveUrl && (
                          <a
                            href={m.driveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#4338ca] hover:bg-[#eef2ff] whitespace-nowrap"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>{MR.common.open}</span>
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => onDeleteMaterial(m.id)}
                          aria-label={MR.teacher.deleteMaterial}
                          className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-slate-200 px-3 py-1.5 text-slate-500 hover:border-rose-200 hover:bg-rose-50 hover:text-[#dc2b53]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
                {materials.length === 0 && (
                  <p className="px-5 py-10 text-center text-sm text-slate-500">
                    {MR.common.empty}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 4. FEES & WHATSAPP REMINDERS */}
        {tab === 'fees' && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-sm font-medium text-slate-500">
                  {MR.teacher.pendingTotal}
                </p>
                <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-slate-900">
                  {formatINR(totalPendingAmount)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <p className="text-sm font-medium text-slate-500">
                  {MR.teacher.overdueCount}
                </p>
                <p className="mt-2 font-mono text-3xl font-semibold tabular-nums text-[#dc2b53]">
                  {pendingFeeStudents.filter((s) => s.feeStatus === 'overdue').length}
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setFeeBatchFilter('all')}
                  className={`min-h-[42px] rounded-lg border px-3.5 py-2 text-xs font-semibold whitespace-nowrap ${
                    feeBatchFilter === 'all'
                      ? 'border-[#4f46e5] bg-[#eef2ff] text-[#4338ca]'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  {MR.common.all}
                </button>
                {batches.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setFeeBatchFilter(b.id)}
                    className={`min-h-[42px] rounded-lg border px-3.5 py-2 text-xs font-semibold whitespace-nowrap ${
                      feeBatchFilter === b.id
                        ? 'border-[#4f46e5] bg-[#eef2ff] text-[#4338ca]'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    {b.code}
                  </button>
                ))}
              </div>

              {pendingFeeStudents.length > 0 && (
                <button
                  type="button"
                  onClick={handleBatchReminder}
                  className="inline-flex min-h-[44px] w-fit items-center gap-2 rounded-xl bg-[#f03d65] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#dc2b53] whitespace-nowrap"
                >
                  <Send className="h-4 w-4" />
                  <span>{MR.teacher.sendBatchReminder}</span>
                </button>
              )}
            </div>

            {feeNotice && (
              <div
                role="status"
                className="flex flex-col justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900 sm:flex-row sm:items-center"
              >
                <span>{feeNotice}</span>
                <button
                  type="button"
                  onClick={() => setTab('messages')}
                  className="text-xs font-semibold text-emerald-800 underline whitespace-nowrap"
                >
                  {MR.teacherNav.messages}
                </button>
              </div>
            )}

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm">
                  <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-500">
                    <tr>
                      <th className="px-5 py-3">{MR.common.student}</th>
                      <th className="px-5 py-3">{MR.common.batch}</th>
                      <th className="px-5 py-3 text-right">{MR.teacher.feePaidLabel}</th>
                      <th className="px-5 py-3 text-right">{MR.teacher.feePendingLabel}</th>
                      <th className="px-5 py-3">{MR.common.dueDate}</th>
                      <th className="px-5 py-3">{MR.common.status}</th>
                      <th className="px-5 py-3 text-right">{MR.common.actions}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {feeStudents.map((s) => {
                      const pending = Math.max(0, s.feeTotal - s.feePaid);
                      const batch = batchMap.get(s.batchId);
                      const statusLabel =
                        s.feeStatus === 'paid'
                          ? MR.teacher.feeCompleteLabel
                          : s.feeStatus === 'overdue'
                            ? MR.teacher.feeOverdueLabel
                            : MR.teacher.feePartialLabel;
                      const statusClass =
                        s.feeStatus === 'paid'
                          ? 'text-emerald-700'
                          : s.feeStatus === 'overdue'
                            ? 'text-[#dc2b53]'
                            : 'text-amber-700';

                      return (
                        <tr key={s.id} className="hover:bg-slate-50/70">
                          <td className="px-5 py-3.5">
                            <p className="font-semibold text-slate-900">{s.name}</p>
                            <p className="font-mono text-xs tabular-nums text-slate-500">
                              {s.rollNo} · {s.parentPhone}
                            </p>
                          </td>
                          <td className="px-5 py-3.5 text-slate-700">
                            {batch?.code ?? s.batchId}
                          </td>
                          <td className="px-5 py-3.5 text-right font-mono text-xs tabular-nums text-slate-700">
                            {formatINR(s.feePaid)}
                          </td>
                          <td className="px-5 py-3.5 text-right font-mono text-xs font-semibold tabular-nums text-slate-900">
                            {formatINR(pending)}
                          </td>
                          <td className="px-5 py-3.5 font-mono text-xs tabular-nums text-slate-600">
                            {s.dueDate}
                          </td>
                          <td className={`px-5 py-3.5 text-xs font-semibold ${statusClass}`}>
                            {statusLabel}
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            {pending > 0 ? (
                              <button
                                type="button"
                                onClick={() => handleSingleReminder(s)}
                                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#eef2ff] px-3 py-1.5 text-xs font-semibold text-[#4338ca] hover:bg-indigo-100 whitespace-nowrap"
                              >
                                <Send className="h-3.5 w-3.5" />
                                <span>{MR.teacher.sendSingleReminder}</span>
                              </button>
                            ) : (
                              <span className="text-xs text-slate-400">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* 5. WHATSAPP TEMPLATES & DISPATCH LOG */}
        {tab === 'messages' && (
          <div className="space-y-8">
            <section>
              <h2 className="font-display text-lg font-bold text-slate-900">
                {MR.teacher.templatesHeading}
              </h2>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900">
                      {MR.teacher.absenceTemplateLabel}
                    </h3>
                    <button
                      type="button"
                      onClick={() => handleCopy(ABSENCE_ALERT_TEMPLATE_PREVIEW, 'tpl-abs')}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#4f46e5]"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>{copiedId === 'tpl-abs' ? MR.common.copied : MR.common.copy}</span>
                    </button>
                  </div>
                  <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-slate-50 p-3.5 font-sans text-sm leading-relaxed text-slate-700">
                    {ABSENCE_ALERT_TEMPLATE_PREVIEW}
                  </pre>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900">
                      {MR.teacher.feeTemplateLabel}
                    </h3>
                    <button
                      type="button"
                      onClick={() => handleCopy(FEE_DUE_TEMPLATE_PREVIEW, 'tpl-fee')}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#4f46e5]"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>{copiedId === 'tpl-fee' ? MR.common.copied : MR.common.copy}</span>
                    </button>
                  </div>
                  <pre className="mt-3 whitespace-pre-wrap rounded-lg bg-slate-50 p-3.5 font-sans text-sm leading-relaxed text-slate-700">
                    {FEE_DUE_TEMPLATE_PREVIEW}
                  </pre>
                </div>
              </div>
            </section>

            <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="border-b border-slate-200 px-5 py-4">
                <h2 className="font-display text-base font-bold text-slate-900">
                  {MR.teacher.dispatchLogHeading} ({logs.length})
                </h2>
              </div>
              <div className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <div key={log.id} className="space-y-2.5 px-5 py-4">
                    <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                      <p className="text-sm text-slate-900">
                        <span className="font-semibold">{log.studentName}</span>
                        <span className="text-slate-400"> · </span>
                        <span
                          className={`text-xs font-semibold ${
                            log.type === 'absence' ? 'text-[#dc2b53]' : 'text-amber-700'
                          }`}
                        >
                          {log.type === 'absence'
                            ? MR.teacher.typeAbsence
                            : MR.teacher.typeFeeReminder}
                        </span>
                        <span className="text-slate-400"> · </span>
                        <span className="font-mono text-xs tabular-nums text-slate-600">
                          {log.parentPhone}
                        </span>
                      </p>
                      <span className="font-mono text-xs tabular-nums text-slate-500">
                        {log.createdAt}
                      </span>
                    </div>

                    <p className="whitespace-pre-wrap rounded-lg bg-slate-50 px-3.5 py-2.5 text-sm leading-relaxed text-slate-700">
                      {log.message}
                    </p>

                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={buildWhatsAppHref(log.parentPhone, log.message)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 whitespace-nowrap"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>{MR.teacher.openWhatsApp}</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => handleCopy(log.message, log.id)}
                        className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        <span>{copiedId === log.id ? MR.common.copied : MR.common.copy}</span>
                      </button>
                    </div>
                  </div>
                ))}
                {logs.length === 0 && (
                  <p className="px-5 py-10 text-center text-sm text-slate-500">
                    {MR.teacher.noMessagesYet}
                  </p>
                )}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
