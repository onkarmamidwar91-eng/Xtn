import { useState } from 'react';
import {
  AttendanceMap,
  Batch,
  BinaryAttendance,
  StudentRecord,
  StudyMaterial,
  WhatsAppNotificationLog,
} from '../mocks/erpData';
import { erpService, UserSession } from '../services/erpService';
import { LoginPage } from '../pages/LoginPage';
import { TeacherDashboard } from '../pages/TeacherDashboard';
import { StudentDashboard } from '../pages/StudentDashboard';

/**
 * Flat internal routing (Task #1):
 * No public/marketing pages. Direct role-based access strictly for Teachers and Students.
 */
export function App() {
  const [session, setSession] = useState<UserSession | null>(() =>
    erpService.getSession(),
  );
  const [attendance, setAttendance] = useState<AttendanceMap>(() =>
    erpService.getAttendance(),
  );
  const [materials, setMaterials] = useState<StudyMaterial[]>(() =>
    erpService.getMaterials(),
  );
  const [logs, setLogs] = useState<WhatsAppNotificationLog[]>(() =>
    erpService.getNotificationLogs(),
  );

  const batches = erpService.getBatches();
  const students = erpService.getStudents();
  const transactions = erpService.getTransactions();

  const handleSignIn = (next: UserSession) => {
    erpService.saveSession(next);
    setSession(next);
  };

  const handleLogout = () => {
    erpService.clearSession();
    setSession(null);
  };

  const handleSubmitAttendance = (
    dateIso: string,
    batch: Batch,
    records: Record<string, BinaryAttendance>,
    batchStudents: StudentRecord[],
  ) => {
    const result = erpService.submitAttendance(
      dateIso,
      batch,
      records,
      batchStudents,
    );
    setAttendance(result.attendance);
    setLogs(result.logs);
    return result.absentCount;
  };

  const handleAddMaterial = (input: Omit<StudyMaterial, 'id' | 'uploadedAt'>) => {
    setMaterials(erpService.addMaterial(input));
  };

  const handleDeleteMaterial = (id: string) => {
    setMaterials(erpService.deleteMaterial(id));
  };

  const handleSendFeeReminders = (targets: StudentRecord[]) => {
    const result = erpService.sendFeeReminders(targets, batches);
    setLogs(result.logs);
    return result.count;
  };

  if (!session) {
    return <LoginPage students={students} onSignIn={handleSignIn} />;
  }

  if (session.role === 'teacher') {
    return (
      <TeacherDashboard
        session={session}
        batches={batches}
        students={students}
        attendance={attendance}
        materials={materials}
        logs={logs}
        onLogout={handleLogout}
        onSubmitAttendance={handleSubmitAttendance}
        onAddMaterial={handleAddMaterial}
        onDeleteMaterial={handleDeleteMaterial}
        onSendFeeReminders={handleSendFeeReminders}
      />
    );
  }

  const currentStudent =
    students.find((s) => s.id === session.studentId) ?? students[0];
  const currentBatch = batches.find((b) => b.id === currentStudent.batchId);

  return (
    <StudentDashboard
      student={currentStudent}
      batch={currentBatch}
      attendance={attendance}
      materials={materials}
      transactions={transactions}
      onLogout={handleLogout}
    />
  );
}

export default App;
