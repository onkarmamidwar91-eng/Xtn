import {
  AttendanceLog,
  AttendanceStatus,
  Batch,
  FeeStatus,
  FeeTransaction,
  INITIAL_ATTENDANCE,
  INITIAL_BATCHES,
  INITIAL_STUDENTS,
  INITIAL_TIMETABLE,
  INITIAL_TRANSACTIONS,
  Student,
  TimetableSlot,
} from '../mocks/erpData';

const STORAGE_KEYS = {
  batches: 'xtn_erp_batches_v1',
  students: 'xtn_erp_students_v1',
  transactions: 'xtn_erp_transactions_v1',
  attendance: 'xtn_erp_attendance_v1',
  timetable: 'xtn_erp_timetable_v1',
  session: 'xtn_erp_session_v1',
} as const;

export interface ErpSession {
  email: string;
  name: string;
  role: 'Admin' | 'Faculty' | 'Student';
}

export const API_CONFIG = {
  baseUrl: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8000/api/v1',
  useMockApi: import.meta.env.VITE_USE_MOCK_API !== 'false',
};

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors in restricted preview sessions
  }
}

function deriveFeeStatus(total: number, paid: number): FeeStatus {
  if (paid >= total) return 'Paid';
  if (paid >= total * 0.5) return 'Partial';
  return 'Overdue';
}

export const erpService = {
  getSession(): ErpSession | null {
    return readStorage<ErpSession | null>(STORAGE_KEYS.session, null);
  },

  saveSession(session: ErpSession): void {
    writeStorage(STORAGE_KEYS.session, session);
  },

  clearSession(): void {
    try {
      window.localStorage.removeItem(STORAGE_KEYS.session);
    } catch {
      // Ignore
    }
  },

  async fetchBatches(): Promise<Batch[]> {
    return readStorage<Batch[]>(STORAGE_KEYS.batches, INITIAL_BATCHES);
  },

  async fetchStudents(): Promise<Student[]> {
    return readStorage<Student[]>(STORAGE_KEYS.students, INITIAL_STUDENTS);
  },

  async fetchTransactions(): Promise<FeeTransaction[]> {
    return readStorage<FeeTransaction[]>(
      STORAGE_KEYS.transactions,
      INITIAL_TRANSACTIONS,
    );
  },

  async fetchAttendance(): Promise<AttendanceLog> {
    return readStorage<AttendanceLog>(
      STORAGE_KEYS.attendance,
      INITIAL_ATTENDANCE,
    );
  },

  async fetchTimetable(): Promise<TimetableSlot[]> {
    return readStorage<TimetableSlot[]>(
      STORAGE_KEYS.timetable,
      INITIAL_TIMETABLE,
    );
  },

  async addStudent(input: {
    name: string;
    email: string;
    phone: string;
    guardianPhone: string;
    batchId: string;
    initialPaid: number;
  }): Promise<{ students: Student[]; batches: Batch[]; transactions: FeeTransaction[] }> {
    const batches = readStorage<Batch[]>(STORAGE_KEYS.batches, INITIAL_BATCHES);
    const students = readStorage<Student[]>(
      STORAGE_KEYS.students,
      INITIAL_STUDENTS,
    );
    const transactions = readStorage<FeeTransaction[]>(
      STORAGE_KEYS.transactions,
      INITIAL_TRANSACTIONS,
    );

    const targetBatch = batches.find((b) => b.id === input.batchId) ?? batches[0];
    const nextNum = String(students.length + 1).padStart(3, '0');
    const feeTotal = targetBatch.annualFee;
    const feePaid = Math.min(Math.max(0, input.initialPaid), feeTotal);
    const newStudent: Student = {
      id: `s-${Date.now()}`,
      rollNo: `XTN-26-${nextNum}`,
      name: input.name.trim(),
      email: input.email.trim(),
      phone: input.phone.trim(),
      guardianPhone: input.guardianPhone.trim(),
      batchId: targetBatch.id,
      stream: targetBatch.stream,
      joinedDate: new Date().toISOString().slice(0, 10),
      attendanceRate: 100,
      feeTotal,
      feePaid,
      feeStatus: deriveFeeStatus(feeTotal, feePaid),
    };

    const nextStudents = [newStudent, ...students];
    const nextBatches = batches.map((b) =>
      b.id === targetBatch.id
        ? { ...b, enrolled: Math.min(b.capacity, b.enrolled + 1) }
        : b,
    );

    let nextTransactions = transactions;
    if (feePaid > 0) {
      const tx: FeeTransaction = {
        id: `tx-${Date.now()}`,
        receiptNo: `RCP-2026-${413 + transactions.length}`,
        studentId: newStudent.id,
        studentName: newStudent.name,
        batchCode: targetBatch.code,
        amount: feePaid,
        mode: 'UPI',
        date: newStudent.joinedDate,
        note: 'Admission fee deposit',
      };
      nextTransactions = [tx, ...transactions];
      writeStorage(STORAGE_KEYS.transactions, nextTransactions);
    }

    writeStorage(STORAGE_KEYS.students, nextStudents);
    writeStorage(STORAGE_KEYS.batches, nextBatches);

    return {
      students: nextStudents,
      batches: nextBatches,
      transactions: nextTransactions,
    };
  },

  async saveBatchAttendance(
    dateKey: string,
    batchId: string,
    records: Record<string, AttendanceStatus>,
  ): Promise<AttendanceLog> {
    const current = readStorage<AttendanceLog>(
      STORAGE_KEYS.attendance,
      INITIAL_ATTENDANCE,
    );
    const next: AttendanceLog = {
      ...current,
      [dateKey]: {
        ...(current[dateKey] ?? {}),
        [batchId]: records,
      },
    };
    writeStorage(STORAGE_KEYS.attendance, next);
    return next;
  },

  async recordPayment(input: {
    studentId: string;
    amount: number;
    mode: FeeTransaction['mode'];
    note: string;
  }): Promise<{ students: Student[]; transactions: FeeTransaction[] }> {
    const students = readStorage<Student[]>(
      STORAGE_KEYS.students,
      INITIAL_STUDENTS,
    );
    const batches = readStorage<Batch[]>(STORAGE_KEYS.batches, INITIAL_BATCHES);
    const transactions = readStorage<FeeTransaction[]>(
      STORAGE_KEYS.transactions,
      INITIAL_TRANSACTIONS,
    );

    const target = students.find((s) => s.id === input.studentId);
    if (!target) return { students, transactions };

    const remaining = Math.max(0, target.feeTotal - target.feePaid);
    const appliedAmount = Math.min(Math.max(0, input.amount), remaining);
    if (appliedAmount <= 0) return { students, transactions };

    const batch = batches.find((b) => b.id === target.batchId);
    const nextStudents = students.map((s) => {
      if (s.id !== input.studentId) return s;
      const updatedPaid = s.feePaid + appliedAmount;
      return {
        ...s,
        feePaid: updatedPaid,
        feeStatus: deriveFeeStatus(s.feeTotal, updatedPaid),
      };
    });

    const tx: FeeTransaction = {
      id: `tx-${Date.now()}`,
      receiptNo: `RCP-2026-${413 + transactions.length}`,
      studentId: target.id,
      studentName: target.name,
      batchCode: batch?.code ?? target.stream.toUpperCase(),
      amount: appliedAmount,
      mode: input.mode,
      date: new Date().toISOString().slice(0, 10),
      note: input.note.trim() || 'Installment payment',
    };
    const nextTransactions = [tx, ...transactions];

    writeStorage(STORAGE_KEYS.students, nextStudents);
    writeStorage(STORAGE_KEYS.transactions, nextTransactions);

    return { students: nextStudents, transactions: nextTransactions };
  },
};

export function formatCurrencyINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}
