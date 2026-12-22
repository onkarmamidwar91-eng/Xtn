import { UserRole } from '../config/site';
import {
  buildAbsenceAlertMessage,
  buildFeeDueReminderMessage,
} from '../config/whatsappTemplates';
import {
  AttendanceMap,
  Batch,
  BinaryAttendance,
  FeeTransaction,
  INITIAL_ATTENDANCE,
  INITIAL_BATCHES,
  INITIAL_MATERIALS,
  INITIAL_NOTIFICATION_LOGS,
  INITIAL_STUDENTS,
  INITIAL_TRANSACTIONS,
  StudentRecord,
  StudyMaterial,
  WhatsAppNotificationLog,
} from '../mocks/erpData';

const KEYS = {
  session: 'xtn_internal_session_v2',
  attendance: 'xtn_internal_attendance_v2',
  materials: 'xtn_internal_materials_v2',
  notifications: 'xtn_internal_notifications_v2',
} as const;

export interface UserSession {
  role: UserRole;
  name: string;
  identifier: string;
  studentId?: string;
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota issues (e.g. very large attachments)
  }
}

function nowStamp(): string {
  const d = new Date();
  const date = d.toISOString().slice(0, 10);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${date} ${hh}:${mm}`;
}

export const erpService = {
  getSession(): UserSession | null {
    return readJson<UserSession | null>(KEYS.session, null);
  },

  saveSession(session: UserSession): void {
    writeJson(KEYS.session, session);
  },

  clearSession(): void {
    try {
      window.localStorage.removeItem(KEYS.session);
    } catch {
      // Ignore
    }
  },

  getBatches(): Batch[] {
    return INITIAL_BATCHES;
  },

  getStudents(): StudentRecord[] {
    return INITIAL_STUDENTS;
  },

  getTransactions(): FeeTransaction[] {
    return INITIAL_TRANSACTIONS;
  },

  getAttendance(): AttendanceMap {
    return readJson<AttendanceMap>(KEYS.attendance, INITIAL_ATTENDANCE);
  },

  getMaterials(): StudyMaterial[] {
    return readJson<StudyMaterial[]>(KEYS.materials, INITIAL_MATERIALS);
  },

  getNotificationLogs(): WhatsAppNotificationLog[] {
    return readJson<WhatsAppNotificationLog[]>(
      KEYS.notifications,
      INITIAL_NOTIFICATION_LOGS,
    );
  },

  submitAttendance(
    dateIso: string,
    batch: Batch,
    records: Record<string, BinaryAttendance>,
    batchStudents: StudentRecord[],
  ): {
    attendance: AttendanceMap;
    logs: WhatsAppNotificationLog[];
    absentCount: number;
  } {
    const currentAtt = erpService.getAttendance();
    const nextAtt: AttendanceMap = {
      ...currentAtt,
      [dateIso]: {
        ...(currentAtt[dateIso] ?? {}),
        [batch.id]: records,
      },
    };
    writeJson(KEYS.attendance, nextAtt);

    const currentLogs = erpService.getNotificationLogs();
    const stamp = nowStamp();
    const newAlerts: WhatsAppNotificationLog[] = [];

    for (const student of batchStudents) {
      if (records[student.id] === 'absent') {
        const message = buildAbsenceAlertMessage({
          studentName: student.name,
          rollNo: student.rollNo,
          batchLabel: batch.code,
          date: dateIso,
        });
        newAlerts.push({
          id: `wa-${Date.now()}-${student.id}`,
          studentId: student.id,
          studentName: student.name,
          rollNo: student.rollNo,
          batchCode: batch.code,
          parentPhone: student.parentPhone,
          type: 'absence',
          message,
          createdAt: stamp,
        });
      }
    }

    const nextLogs = [...newAlerts, ...currentLogs];
    writeJson(KEYS.notifications, nextLogs);

    return {
      attendance: nextAtt,
      logs: nextLogs,
      absentCount: newAlerts.length,
    };
  },

  addMaterial(
    input: Omit<StudyMaterial, 'id' | 'uploadedAt'>,
  ): StudyMaterial[] {
    const current = erpService.getMaterials();
    const entry: StudyMaterial = {
      ...input,
      id: `m-${Date.now()}`,
      uploadedAt: new Date().toISOString().slice(0, 10),
    };
    const next = [entry, ...current];
    writeJson(KEYS.materials, next);
    return next;
  },

  deleteMaterial(id: string): StudyMaterial[] {
    const current = erpService.getMaterials();
    const next = current.filter((m) => m.id !== id);
    writeJson(KEYS.materials, next);
    return next;
  },

  sendFeeReminders(
    targets: StudentRecord[],
    batches: Batch[],
  ): { logs: WhatsAppNotificationLog[]; count: number } {
    const batchMap = new Map(batches.map((b) => [b.id, b]));
    const currentLogs = erpService.getNotificationLogs();
    const stamp = nowStamp();
    const newLogs: WhatsAppNotificationLog[] = [];

    for (const student of targets) {
      const pending = Math.max(0, student.feeTotal - student.feePaid);
      if (pending <= 0) continue;
      const batch = batchMap.get(student.batchId);
      const message = buildFeeDueReminderMessage({
        studentName: student.name,
        rollNo: student.rollNo,
        batchLabel: batch?.code ?? student.batchId,
        pendingAmount: pending,
        dueDate: student.dueDate,
      });
      newLogs.push({
        id: `wa-fee-${Date.now()}-${student.id}`,
        studentId: student.id,
        studentName: student.name,
        rollNo: student.rollNo,
        batchCode: batch?.code ?? student.batchId,
        parentPhone: student.parentPhone,
        type: 'fee_reminder',
        message,
        createdAt: stamp,
      });
    }

    const nextLogs = [...newLogs, ...currentLogs];
    writeJson(KEYS.notifications, nextLogs);
    return { logs: nextLogs, count: newLogs.length };
  },
};

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function isValidDriveUrl(url: string): boolean {
  try {
    const parsed = new URL(url.trim());
    return (
      parsed.protocol === 'https:' &&
      (parsed.hostname === 'drive.google.com' ||
        parsed.hostname === 'docs.google.com')
    );
  } catch {
    return false;
  }
}
