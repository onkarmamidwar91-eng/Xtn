import { useEffect, useState } from 'react';
import { ErpRoute } from '../config/site';
import {
  AttendanceLog,
  AttendanceStatus,
  Batch,
  FeeTransaction,
  Student,
  TimetableSlot,
} from '../mocks/erpData';
import { ErpSession, erpService } from '../services/erpService';
import { Sidebar } from '../components/Sidebar';
import { Topbar } from '../components/Topbar';
import { LoginPortalPage } from '../pages/LoginPortalPage';
import { DashboardPage } from '../pages/DashboardPage';
import { BatchesPage } from '../pages/BatchesPage';
import { StudentsPage } from '../pages/StudentsPage';
import { AttendancePage } from '../pages/AttendancePage';
import { FeesPage } from '../pages/FeesPage';
import { TimetablePage } from '../pages/TimetablePage';

export function App() {
  const [session, setSession] = useState<ErpSession | null>(() =>
    erpService.getSession(),
  );
  const [activeRoute, setActiveRoute] = useState<ErpRoute>('overview');
  const [focusedBatchId, setFocusedBatchId] = useState<string | undefined>(
    undefined,
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [batches, setBatches] = useState<Batch[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [transactions, setTransactions] = useState<FeeTransaction[]>([]);
  const [attendance, setAttendance] = useState<AttendanceLog>({});
  const [timetable, setTimetable] = useState<TimetableSlot[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadAll() {
      const [b, s, t, a, tt] = await Promise.all([
        erpService.fetchBatches(),
        erpService.fetchStudents(),
        erpService.fetchTransactions(),
        erpService.fetchAttendance(),
        erpService.fetchTimetable(),
      ]);
      if (!active) return;
      setBatches(b);
      setStudents(s);
      setTransactions(t);
      setAttendance(a);
      setTimetable(tt);
      setLoading(false);
    }
    loadAll();
    return () => {
      active = false;
    };
  }, []);

  const handleSignIn = (nextSession: ErpSession) => {
    erpService.saveSession(nextSession);
    setSession(nextSession);
    setActiveRoute('overview');
  };

  const handleLogout = () => {
    erpService.clearSession();
    setSession(null);
    setMobileMenuOpen(false);
  };

  const handleNavigate = (route: ErpRoute, batchId?: string) => {
    setFocusedBatchId(batchId);
    setActiveRoute(route);
  };

  const handleAddStudent = async (input: {
    name: string;
    email: string;
    phone: string;
    guardianPhone: string;
    batchId: string;
    initialPaid: number;
  }) => {
    const updated = await erpService.addStudent(input);
    setStudents(updated.students);
    setBatches(updated.batches);
    setTransactions(updated.transactions);
  };

  const handleSaveAttendance = async (
    dateKey: string,
    batchId: string,
    records: Record<string, AttendanceStatus>,
  ) => {
    const updated = await erpService.saveBatchAttendance(
      dateKey,
      batchId,
      records,
    );
    setAttendance(updated);
  };

  const handleRecordPayment = async (input: {
    studentId: string;
    amount: number;
    mode: FeeTransaction['mode'];
    note: string;
  }) => {
    const updated = await erpService.recordPayment(input);
    setStudents(updated.students);
    setTransactions(updated.transactions);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] text-sm text-slate-600">
        Loading XTN Academy ERP...
      </div>
    );
  }

  if (!session) {
    return <LoginPortalPage batches={batches} onSignIn={handleSignIn} />;
  }

  return (
    <div className="flex min-h-screen bg-[#f8fafc] text-slate-900">
      <Sidebar
        activeRoute={activeRoute}
        mobileOpen={mobileMenuOpen}
        onSelectRoute={(route) => handleNavigate(route)}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          activeRoute={activeRoute}
          session={session}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onLogout={handleLogout}
          onPrimaryAction={
            activeRoute === 'overview'
              ? () => handleNavigate('attendance')
              : undefined
          }
          primaryActionLabel={
            activeRoute === 'overview' ? 'Take attendance' : undefined
          }
        />

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {activeRoute === 'overview' && (
            <DashboardPage
              batches={batches}
              students={students}
              transactions={transactions}
              attendance={attendance}
              onNavigate={handleNavigate}
            />
          )}
          {activeRoute === 'batches' && (
            <BatchesPage batches={batches} onNavigate={handleNavigate} />
          )}
          {activeRoute === 'students' && (
            <StudentsPage
              batches={batches}
              students={students}
              initialBatchId={focusedBatchId}
              onAddStudent={handleAddStudent}
            />
          )}
          {activeRoute === 'attendance' && (
            <AttendancePage
              batches={batches}
              students={students}
              attendance={attendance}
              initialBatchId={focusedBatchId}
              onSaveAttendance={handleSaveAttendance}
            />
          )}
          {activeRoute === 'fees' && (
            <FeesPage
              students={students}
              transactions={transactions}
              onRecordPayment={handleRecordPayment}
            />
          )}
          {activeRoute === 'timetable' && <TimetablePage slots={timetable} />}
        </main>
      </div>
    </div>
  );
}

export default App;
