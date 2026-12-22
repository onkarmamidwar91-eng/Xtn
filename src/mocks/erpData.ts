export type StreamType = 'Science' | 'Commerce' | 'Foundation';
export type FeeStatus = 'Paid' | 'Partial' | 'Overdue';
export type AttendanceStatus = 'Present' | 'Absent' | 'Late';

export interface Batch {
  id: string;
  code: string;
  name: string;
  stream: StreamType;
  grade: string;
  schedule: string;
  room: string;
  faculty: string;
  enrolled: number;
  capacity: number;
  annualFee: number;
  imageUrl: string;
  description: string;
}

export interface Student {
  id: string;
  rollNo: string;
  name: string;
  email: string;
  phone: string;
  guardianPhone: string;
  batchId: string;
  stream: StreamType;
  joinedDate: string;
  attendanceRate: number;
  feeTotal: number;
  feePaid: number;
  feeStatus: FeeStatus;
}

export interface FeeTransaction {
  id: string;
  receiptNo: string;
  studentId: string;
  studentName: string;
  batchCode: string;
  amount: number;
  mode: 'UPI' | 'Bank Transfer' | 'Card' | 'Cash';
  date: string;
  note: string;
}

export interface TimetableSlot {
  id: string;
  day: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat';
  time: string;
  subject: string;
  faculty: string;
  batchCode: string;
  stream: StreamType;
  room: string;
}

export interface AttendanceLog {
  [dateKey: string]: {
    [batchId: string]: {
      [studentId: string]: AttendanceStatus;
    };
  };
}

export const INITIAL_BATCHES: Batch[] = [
  {
    id: 'b-sci-12',
    code: 'SCI-12A',
    name: 'JEE & NEET Integrated',
    stream: 'Science',
    grade: 'Class 12',
    schedule: 'Mon–Sat · 7:30 AM – 11:00 AM',
    room: 'Lab Wing 201',
    faculty: 'Dr. Arvind Kulkarni',
    enrolled: 46,
    capacity: 50,
    annualFee: 68000,
    imageUrl: '/assets/aistudio/batch-science_f3771829.jpg',
    description:
      'Physics, Chemistry, Mathematics, and Biology with weekly full-length test series and practical lab reviews.',
  },
  {
    id: 'b-com-12',
    code: 'COM-12B',
    name: 'Board & CA Foundation Track',
    stream: 'Commerce',
    grade: 'Class 12',
    schedule: 'Mon–Sat · 11:30 AM – 2:30 PM',
    room: 'Hall B-104',
    faculty: 'Prof. Meera Deshmukh',
    enrolled: 38,
    capacity: 45,
    annualFee: 46000,
    imageUrl: '/assets/aistudio/batch-commerce_bda372d1.jpg',
    description:
      'Accountancy, Economics, Business Law, and Quantitative Aptitude focused on board scores and CA entrance.',
  },
  {
    id: 'b-fnd-10',
    code: 'FND-10C',
    name: 'Olympiad & Board Foundation',
    stream: 'Foundation',
    grade: 'Class 9 & 10',
    schedule: 'Mon–Fri · 4:00 PM – 6:30 PM',
    room: 'Room A-108',
    faculty: 'Prof. Rohan Joshi',
    enrolled: 42,
    capacity: 48,
    annualFee: 36000,
    imageUrl: '/assets/aistudio/batch-foundation_54e27ff5.jpg',
    description:
      'Concept mastery in Mathematics, Science, and Mental Ability with guided peer study sessions.',
  },
];

export const INITIAL_STUDENTS: Student[] = [
  {
    id: 's-101',
    rollNo: 'XTN-26-001',
    name: 'Aarav Patil',
    email: 'aarav.patil@student.xtn.edu.in',
    phone: '+91 98230 11204',
    guardianPhone: '+91 98230 11200',
    batchId: 'b-sci-12',
    stream: 'Science',
    joinedDate: '2026-06-08',
    attendanceRate: 96,
    feeTotal: 68000,
    feePaid: 68000,
    feeStatus: 'Paid',
  },
  {
    id: 's-102',
    rollNo: 'XTN-26-002',
    name: 'Ananya Sharma',
    email: 'ananya.sharma@student.xtn.edu.in',
    phone: '+91 98601 44512',
    guardianPhone: '+91 98601 44500',
    batchId: 'b-sci-12',
    stream: 'Science',
    joinedDate: '2026-06-09',
    attendanceRate: 92,
    feeTotal: 68000,
    feePaid: 45000,
    feeStatus: 'Partial',
  },
  {
    id: 's-103',
    rollNo: 'XTN-26-003',
    name: 'Siddharth Rao',
    email: 'siddharth.rao@student.xtn.edu.in',
    phone: '+91 97654 22190',
    guardianPhone: '+91 97654 22101',
    batchId: 'b-sci-12',
    stream: 'Science',
    joinedDate: '2026-06-11',
    attendanceRate: 81,
    feeTotal: 68000,
    feePaid: 28000,
    feeStatus: 'Overdue',
  },
  {
    id: 's-104',
    rollNo: 'XTN-26-004',
    name: 'Neha Kulkarni',
    email: 'neha.k@student.xtn.edu.in',
    phone: '+91 98902 77831',
    guardianPhone: '+91 98902 77802',
    batchId: 'b-com-12',
    stream: 'Commerce',
    joinedDate: '2026-06-10',
    attendanceRate: 94,
    feeTotal: 46000,
    feePaid: 46000,
    feeStatus: 'Paid',
  },
  {
    id: 's-105',
    rollNo: 'XTN-26-005',
    name: 'Kabir Mehta',
    email: 'kabir.mehta@student.xtn.edu.in',
    phone: '+91 99220 33148',
    guardianPhone: '+91 99220 33105',
    batchId: 'b-com-12',
    stream: 'Commerce',
    joinedDate: '2026-06-12',
    attendanceRate: 88,
    feeTotal: 46000,
    feePaid: 26000,
    feeStatus: 'Partial',
  },
  {
    id: 's-106',
    rollNo: 'XTN-26-006',
    name: 'Ishita Nair',
    email: 'ishita.nair@student.xtn.edu.in',
    phone: '+91 97300 66219',
    guardianPhone: '+91 97300 66200',
    batchId: 'b-com-12',
    stream: 'Commerce',
    joinedDate: '2026-06-14',
    attendanceRate: 79,
    feeTotal: 46000,
    feePaid: 15000,
    feeStatus: 'Overdue',
  },
  {
    id: 's-107',
    rollNo: 'XTN-26-007',
    name: 'Vihaan Verma',
    email: 'vihaan.v@student.xtn.edu.in',
    phone: '+91 96890 15540',
    guardianPhone: '+91 96890 15500',
    batchId: 'b-fnd-10',
    stream: 'Foundation',
    joinedDate: '2026-06-15',
    attendanceRate: 98,
    feeTotal: 36000,
    feePaid: 36000,
    feeStatus: 'Paid',
  },
  {
    id: 's-108',
    rollNo: 'XTN-26-008',
    name: 'Diya Iyer',
    email: 'diya.iyer@student.xtn.edu.in',
    phone: '+91 95450 88211',
    guardianPhone: '+91 95450 88201',
    batchId: 'b-fnd-10',
    stream: 'Foundation',
    joinedDate: '2026-06-16',
    attendanceRate: 93,
    feeTotal: 36000,
    feePaid: 24000,
    feeStatus: 'Partial',
  },
  {
    id: 's-109',
    rollNo: 'XTN-26-009',
    name: 'Rohan Bhosale',
    email: 'rohan.b@student.xtn.edu.in',
    phone: '+91 98225 90123',
    guardianPhone: '+91 98225 90100',
    batchId: 'b-fnd-10',
    stream: 'Foundation',
    joinedDate: '2026-06-18',
    attendanceRate: 90,
    feeTotal: 36000,
    feePaid: 36000,
    feeStatus: 'Paid',
  },
  {
    id: 's-110',
    rollNo: 'XTN-26-010',
    name: 'Tanvi Sawant',
    email: 'tanvi.s@student.xtn.edu.in',
    phone: '+91 97662 41908',
    guardianPhone: '+91 97662 41900',
    batchId: 'b-sci-12',
    stream: 'Science',
    joinedDate: '2026-06-20',
    attendanceRate: 95,
    feeTotal: 68000,
    feePaid: 68000,
    feeStatus: 'Paid',
  },
];

export const INITIAL_TRANSACTIONS: FeeTransaction[] = [
  {
    id: 'tx-501',
    receiptNo: 'RCP-2026-412',
    studentId: 's-101',
    studentName: 'Aarav Patil',
    batchCode: 'SCI-12A',
    amount: 34000,
    mode: 'UPI',
    date: '2026-12-18',
    note: 'Term 2 installment',
  },
  {
    id: 'tx-502',
    receiptNo: 'RCP-2026-411',
    studentId: 's-104',
    studentName: 'Neha Kulkarni',
    batchCode: 'COM-12B',
    amount: 23000,
    mode: 'Bank Transfer',
    date: '2026-12-15',
    note: 'Term 2 installment',
  },
  {
    id: 'tx-503',
    receiptNo: 'RCP-2026-410',
    studentId: 's-107',
    studentName: 'Vihaan Verma',
    batchCode: 'FND-10C',
    amount: 18000,
    mode: 'Card',
    date: '2026-12-12',
    note: 'Full annual settlement',
  },
  {
    id: 'tx-504',
    receiptNo: 'RCP-2026-409',
    studentId: 's-102',
    studentName: 'Ananya Sharma',
    batchCode: 'SCI-12A',
    amount: 25000,
    mode: 'UPI',
    date: '2026-12-09',
    note: 'Partial Term 2 payment',
  },
];

export const INITIAL_TIMETABLE: TimetableSlot[] = [
  { id: 'tt-1', day: 'Mon', time: '07:30 – 09:00', subject: 'Physics: Electrostatics', faculty: 'Dr. Arvind Kulkarni', batchCode: 'SCI-12A', stream: 'Science', room: 'Lab 201' },
  { id: 'tt-2', day: 'Mon', time: '09:15 – 10:45', subject: 'Organic Chemistry', faculty: 'Dr. Sunita Rao', batchCode: 'SCI-12A', stream: 'Science', room: 'Lab 202' },
  { id: 'tt-3', day: 'Mon', time: '11:30 – 13:00', subject: 'Financial Accounting', faculty: 'Prof. Meera Deshmukh', batchCode: 'COM-12B', stream: 'Commerce', room: 'Hall B-104' },
  { id: 'tt-4', day: 'Mon', time: '16:00 – 17:30', subject: 'Algebra & Number Theory', faculty: 'Prof. Rohan Joshi', batchCode: 'FND-10C', stream: 'Foundation', room: 'Room A-108' },
  { id: 'tt-5', day: 'Tue', time: '07:30 – 09:00', subject: 'Calculus & Vectors', faculty: 'Prof. Vikram Sane', batchCode: 'SCI-12A', stream: 'Science', room: 'Lab 201' },
  { id: 'tt-6', day: 'Tue', time: '11:30 – 13:00', subject: 'Macroeconomics', faculty: 'Prof. Meera Deshmukh', batchCode: 'COM-12B', stream: 'Commerce', room: 'Hall B-104' },
  { id: 'tt-7', day: 'Tue', time: '16:00 – 17:30', subject: 'Physics Foundations', faculty: 'Dr. Arvind Kulkarni', batchCode: 'FND-10C', stream: 'Foundation', room: 'Room A-108' },
  { id: 'tt-8', day: 'Wed', time: '07:30 – 09:00', subject: 'Physical Chemistry Lab', faculty: 'Dr. Sunita Rao', batchCode: 'SCI-12A', stream: 'Science', room: 'Lab 202' },
  { id: 'tt-9', day: 'Wed', time: '11:30 – 13:00', subject: 'Business Law Basics', faculty: 'Adv. Priya Kale', batchCode: 'COM-12B', stream: 'Commerce', room: 'Hall B-104' },
  { id: 'tt-10', day: 'Wed', time: '16:00 – 17:30', subject: 'Geometry & Proofs', faculty: 'Prof. Rohan Joshi', batchCode: 'FND-10C', stream: 'Foundation', room: 'Room A-108' },
  { id: 'tt-11', day: 'Thu', time: '07:30 – 09:00', subject: 'Modern Physics', faculty: 'Dr. Arvind Kulkarni', batchCode: 'SCI-12A', stream: 'Science', room: 'Lab 201' },
  { id: 'tt-12', day: 'Thu', time: '11:30 – 13:00', subject: 'Quantitative Aptitude', faculty: 'Prof. Vikram Sane', batchCode: 'COM-12B', stream: 'Commerce', room: 'Hall B-104' },
  { id: 'tt-13', day: 'Thu', time: '16:00 – 17:30', subject: 'Chemistry Lab Intro', faculty: 'Dr. Sunita Rao', batchCode: 'FND-10C', stream: 'Foundation', room: 'Lab 202' },
  { id: 'tt-14', day: 'Fri', time: '07:30 – 09:00', subject: 'Biology: Genetics', faculty: 'Dr. Kavita More', batchCode: 'SCI-12A', stream: 'Science', room: 'Lab 201' },
  { id: 'tt-15', day: 'Fri', time: '11:30 – 13:00', subject: 'Audit Case Studies', faculty: 'Prof. Meera Deshmukh', batchCode: 'COM-12B', stream: 'Commerce', room: 'Hall B-104' },
  { id: 'tt-16', day: 'Fri', time: '16:00 – 17:30', subject: 'Olympiad Problem Set', faculty: 'Prof. Rohan Joshi', batchCode: 'FND-10C', stream: 'Foundation', room: 'Room A-108' },
  { id: 'tt-17', day: 'Sat', time: '08:00 – 11:00', subject: 'Weekly Mock Test', faculty: 'Exam Cell', batchCode: 'SCI-12A', stream: 'Science', room: 'Main Hall' },
  { id: 'tt-18', day: 'Sat', time: '11:30 – 13:30', subject: 'CA Foundation Practice', faculty: 'Prof. Meera Deshmukh', batchCode: 'COM-12B', stream: 'Commerce', room: 'Hall B-104' },
];

export const TODAY_ISO = '2026-12-22';

export const INITIAL_ATTENDANCE: AttendanceLog = {
  [TODAY_ISO]: {
    'b-sci-12': {
      's-101': 'Present',
      's-102': 'Present',
      's-103': 'Late',
      's-110': 'Present',
    },
    'b-com-12': {
      's-104': 'Present',
      's-105': 'Present',
      's-106': 'Absent',
    },
    'b-fnd-10': {
      's-107': 'Present',
      's-108': 'Present',
      's-109': 'Present',
    },
  },
};
