export type BinaryAttendance = 'present' | 'absent';
export type FeeStatus = 'paid' | 'partial' | 'overdue';
export type MaterialSourceType = 'file' | 'drive';
export type NotificationType = 'absence' | 'fee_reminder';

export interface Batch {
  id: string;
  code: string;
  label: string;
  grade: string;
  timing: string;
  room: string;
}

export interface StudentRecord {
  id: string;
  rollNo: string;
  name: string;
  batchId: string;
  grade: string;
  email: string;
  phone: string;
  parentPhone: string;
  feeTotal: number;
  feePaid: number;
  dueDate: string;
  feeStatus: FeeStatus;
}

export interface FeeTransaction {
  id: string;
  receiptNo: string;
  studentId: string;
  date: string;
  amount: number;
  mode: 'UPI' | 'बँक ट्रान्सफर' | 'रोख';
  note: string;
}

export interface StudyMaterial {
  id: string;
  title: string;
  grade: string;
  subject: string;
  batchId: string;
  sourceType: MaterialSourceType;
  fileName?: string;
  fileMime?: string;
  fileSizeKb?: number;
  fileDataUrl?: string;
  driveUrl?: string;
  uploadedBy: string;
  uploadedAt: string;
}

export interface WhatsAppNotificationLog {
  id: string;
  studentId: string;
  studentName: string;
  rollNo: string;
  batchCode: string;
  parentPhone: string;
  type: NotificationType;
  message: string;
  createdAt: string;
}

export interface AttendanceMap {
  [dateIso: string]: {
    [batchId: string]: {
      [studentId: string]: BinaryAttendance;
    };
  };
}

export const TODAY_ISO = '2026-12-22';

export const INITIAL_BATCHES: Batch[] = [
  {
    id: 'b-12-sci',
    code: '12-SCI-A',
    label: '१२ वी विज्ञान — सकाळ',
    grade: 'इयत्ता १२ वी',
    timing: 'सकाळी ७:३० – ११:००',
    room: 'लॅब २०१',
  },
  {
    id: 'b-12-com',
    code: '12-COM-B',
    label: '१२ वी वाणिज्य — दुपार',
    grade: 'इयत्ता १२ वी',
    timing: 'सकाळी ११:३० – २:३०',
    room: 'हॉल १०४',
  },
  {
    id: 'b-10-fnd',
    code: '10-FND-C',
    label: '१० वी फाउंडेशन — संध्याकाळ',
    grade: 'इयत्ता १० वी',
    timing: 'संध्याकाळी ४:०० – ६:३०',
    room: 'खोली १०८',
  },
];

export const INITIAL_STUDENTS: StudentRecord[] = [
  {
    id: 's-1',
    rollNo: 'XTN-12-001',
    name: 'आरव पाटील',
    batchId: 'b-12-sci',
    grade: 'इयत्ता १२ वी',
    email: 'aarav@student.xtn.in',
    phone: '9823011204',
    parentPhone: '9823011200',
    feeTotal: 68000,
    feePaid: 50000,
    dueDate: '2026-12-30',
    feeStatus: 'partial',
  },
  {
    id: 's-2',
    rollNo: 'XTN-12-002',
    name: 'अनन्या शर्मा',
    batchId: 'b-12-sci',
    grade: 'इयत्ता १२ वी',
    email: 'ananya@student.xtn.in',
    phone: '9860144512',
    parentPhone: '9860144500',
    feeTotal: 68000,
    feePaid: 68000,
    dueDate: '2026-12-30',
    feeStatus: 'paid',
  },
  {
    id: 's-3',
    rollNo: 'XTN-12-003',
    name: 'सिद्धार्थ राव',
    batchId: 'b-12-sci',
    grade: 'इयत्ता १२ वी',
    email: 'siddharth@student.xtn.in',
    phone: '9765422190',
    parentPhone: '9765422101',
    feeTotal: 68000,
    feePaid: 28000,
    dueDate: '2026-12-15',
    feeStatus: 'overdue',
  },
  {
    id: 's-4',
    rollNo: 'XTN-12-004',
    name: 'तन्वी सावंत',
    batchId: 'b-12-sci',
    grade: 'इयत्ता १२ वी',
    email: 'tanvi@student.xtn.in',
    phone: '9766241908',
    parentPhone: '9766241900',
    feeTotal: 68000,
    feePaid: 42000,
    dueDate: '2026-12-28',
    feeStatus: 'partial',
  },
  {
    id: 's-5',
    rollNo: 'XTN-12-101',
    name: 'नेहा कुलकर्णी',
    batchId: 'b-12-com',
    grade: 'इयत्ता १२ वी',
    email: 'neha@student.xtn.in',
    phone: '9890277831',
    parentPhone: '9890277802',
    feeTotal: 46000,
    feePaid: 46000,
    dueDate: '2026-12-30',
    feeStatus: 'paid',
  },
  {
    id: 's-6',
    rollNo: 'XTN-12-102',
    name: 'कबीर मेहता',
    batchId: 'b-12-com',
    grade: 'इयत्ता १२ वी',
    email: 'kabir@student.xtn.in',
    phone: '9922033148',
    parentPhone: '9922033105',
    feeTotal: 46000,
    feePaid: 20000,
    dueDate: '2026-12-18',
    feeStatus: 'overdue',
  },
  {
    id: 's-7',
    rollNo: 'XTN-12-103',
    name: 'इशिता नायर',
    batchId: 'b-12-com',
    grade: 'इयत्ता १२ वी',
    email: 'ishita@student.xtn.in',
    phone: '9730066219',
    parentPhone: '9730066200',
    feeTotal: 46000,
    feePaid: 30000,
    dueDate: '2027-01-05',
    feeStatus: 'partial',
  },
  {
    id: 's-8',
    rollNo: 'XTN-10-201',
    name: 'विहान वर्मा',
    batchId: 'b-10-fnd',
    grade: 'इयत्ता १० वी',
    email: 'vihaan@student.xtn.in',
    phone: '9689015540',
    parentPhone: '9689015500',
    feeTotal: 36000,
    feePaid: 36000,
    dueDate: '2026-12-30',
    feeStatus: 'paid',
  },
  {
    id: 's-9',
    rollNo: 'XTN-10-202',
    name: 'दिया अय्यर',
    batchId: 'b-10-fnd',
    grade: 'इयत्ता १० वी',
    email: 'diya@student.xtn.in',
    phone: '9545088211',
    parentPhone: '9545088201',
    feeTotal: 36000,
    feePaid: 18000,
    dueDate: '2026-12-20',
    feeStatus: 'overdue',
  },
  {
    id: 's-10',
    rollNo: 'XTN-10-203',
    name: 'रोहन भोसले',
    batchId: 'b-10-fnd',
    grade: 'इयत्ता १० वी',
    email: 'rohan@student.xtn.in',
    phone: '9822590123',
    parentPhone: '9822590100',
    feeTotal: 36000,
    feePaid: 26000,
    dueDate: '2027-01-10',
    feeStatus: 'partial',
  },
];

export const INITIAL_ATTENDANCE: AttendanceMap = {
  '2026-12-17': {
    'b-12-sci': { 's-1': 'present', 's-2': 'present', 's-3': 'absent', 's-4': 'present' },
    'b-12-com': { 's-5': 'present', 's-6': 'present', 's-7': 'present' },
    'b-10-fnd': { 's-8': 'present', 's-9': 'present', 's-10': 'present' },
  },
  '2026-12-18': {
    'b-12-sci': { 's-1': 'present', 's-2': 'present', 's-3': 'present', 's-4': 'present' },
    'b-12-com': { 's-5': 'present', 's-6': 'absent', 's-7': 'present' },
    'b-10-fnd': { 's-8': 'present', 's-9': 'absent', 's-10': 'present' },
  },
  '2026-12-19': {
    'b-12-sci': { 's-1': 'absent', 's-2': 'present', 's-3': 'present', 's-4': 'present' },
    'b-12-com': { 's-5': 'present', 's-6': 'present', 's-7': 'absent' },
    'b-10-fnd': { 's-8': 'present', 's-9': 'present', 's-10': 'present' },
  },
  '2026-12-20': {
    'b-12-sci': { 's-1': 'present', 's-2': 'present', 's-3': 'absent', 's-4': 'present' },
    'b-12-com': { 's-5': 'present', 's-6': 'absent', 's-7': 'present' },
    'b-10-fnd': { 's-8': 'present', 's-9': 'present', 's-10': 'present' },
  },
  '2026-12-21': {
    'b-12-sci': { 's-1': 'present', 's-2': 'present', 's-3': 'present', 's-4': 'absent' },
    'b-12-com': { 's-5': 'present', 's-6': 'present', 's-7': 'present' },
    'b-10-fnd': { 's-8': 'present', 's-9': 'present', 's-10': 'absent' },
  },
  [TODAY_ISO]: {
    'b-12-sci': { 's-1': 'present', 's-2': 'present', 's-3': 'present', 's-4': 'present' },
  },
};

export const INITIAL_MATERIALS: StudyMaterial[] = [
  {
    id: 'm-1',
    title: 'भौतिकशास्त्र — विद्युतस्थैतिकी सूत्र संकलन',
    grade: 'इयत्ता १२ वी',
    subject: 'भौतिकशास्त्र (Physics)',
    batchId: 'b-12-sci',
    sourceType: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1xtn-physics-electrostatics',
    uploadedBy: 'डॉ. अरविंद कुलकर्णी',
    uploadedAt: '2026-12-21',
  },
  {
    id: 'm-2',
    title: 'रसायनशास्त्र — सेंद्रिय अभिक्रिया सराव पत्रिका',
    grade: 'इयत्ता १२ वी',
    subject: 'रसायनशास्त्र (Chemistry)',
    batchId: 'b-12-sci',
    sourceType: 'file',
    fileName: 'organic-chemistry-sheet-04.pdf',
    fileMime: 'application/pdf',
    fileSizeKb: 420,
    uploadedBy: 'डॉ. सुनीता राव',
    uploadedAt: '2026-12-20',
  },
  {
    id: 'm-3',
    title: 'लेखाशास्त्र — ताळेबंद सोडवलेली उदाहरणे',
    grade: 'इयत्ता १२ वी',
    subject: 'लेखाशास्त्र (Accountancy)',
    batchId: 'b-12-com',
    sourceType: 'drive',
    driveUrl: 'https://drive.google.com/drive/folders/1xtn-accounts-balance-sheet',
    uploadedBy: 'प्रा. मीरा देशमुख',
    uploadedAt: '2026-12-19',
  },
  {
    id: 'm-4',
    title: 'गणित — बीजगणित सराव प्रश्नसंच',
    grade: 'इयत्ता १० वी',
    subject: 'गणित (Mathematics)',
    batchId: 'b-10-fnd',
    sourceType: 'file',
    fileName: 'algebra-practice-set-02.pdf',
    fileMime: 'application/pdf',
    fileSizeKb: 280,
    uploadedBy: 'प्रा. रोहन जोशी',
    uploadedAt: '2026-12-18',
  },
];

export const INITIAL_TRANSACTIONS: FeeTransaction[] = [
  {
    id: 'tx-1',
    receiptNo: 'RCP-26-401',
    studentId: 's-1',
    date: '2026-06-15',
    amount: 30000,
    mode: 'UPI',
    note: 'प्रथम हप्ता (सत्र १)',
  },
  {
    id: 'tx-2',
    receiptNo: 'RCP-26-412',
    studentId: 's-1',
    date: '2026-10-12',
    amount: 20000,
    mode: 'बँक ट्रान्सफर',
    note: 'द्वितीय हप्ता (सत्र २)',
  },
  {
    id: 'tx-3',
    receiptNo: 'RCP-26-415',
    studentId: 's-2',
    date: '2026-06-18',
    amount: 68000,
    mode: 'UPI',
    note: 'पूर्ण वार्षिक शुल्क',
  },
  {
    id: 'tx-4',
    receiptNo: 'RCP-26-420',
    studentId: 's-3',
    date: '2026-06-25',
    amount: 28000,
    mode: 'रोख',
    note: 'प्रवेश हप्ता',
  },
  {
    id: 'tx-5',
    receiptNo: 'RCP-26-425',
    studentId: 's-5',
    date: '2026-06-20',
    amount: 46000,
    mode: 'बँक ट्रान्सफर',
    note: 'पूर्ण वार्षिक शुल्क',
  },
  {
    id: 'tx-6',
    receiptNo: 'RCP-26-428',
    studentId: 's-6',
    date: '2026-07-02',
    amount: 20000,
    mode: 'UPI',
    note: 'प्रथम हप्ता',
  },
];

export const INITIAL_NOTIFICATION_LOGS: WhatsAppNotificationLog[] = [
  {
    id: 'wa-1',
    studentId: 's-3',
    studentName: 'सिद्धार्थ राव',
    rollNo: 'XTN-12-003',
    batchCode: '12-SCI-A',
    parentPhone: '9765422101',
    type: 'absence',
    message:
      'नमस्कार पालक,\nXTN Academy कडून महत्त्वाची सूचना.\nआपला/आपली पाल्य सिद्धार्थ राव (रोल क्र.: XTN-12-003, बॅच: 12-SCI-A) आज दिनांक 2026-12-20 रोजी वर्गात गैरहजर होता/होती.\nकृपया काही अडचण असल्यास वर्गाशी संपर्क साधा.\n— XTN Academy',
    createdAt: '2026-12-20 08:12',
  },
];
