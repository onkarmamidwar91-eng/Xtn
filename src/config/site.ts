export type ErpRoute =
  | 'overview'
  | 'batches'
  | 'students'
  | 'attendance'
  | 'fees'
  | 'timetable';

export type UserRole = 'Admin' | 'Faculty' | 'Student';

export interface NavItem {
  id: ErpRoute;
  label: string;
  description: string;
}

export const SITE_CONFIG = {
  brandName: 'XTN Academy ERP',
  shortName: 'XTN Academy',
  academicYear: '2026–27',
  contactEmail: 'admissions@xtnacademy.edu.in',
  contactPhone: '+91 20 4120 8840',
  campusAddress: 'FC Road Campus, Shivajinagar, Pune',
  heroImage: '/assets/aistudio/hero-student_438417ab.jpg',
  batchImages: {
    Science: '/assets/aistudio/batch-science_f3771829.jpg',
    Commerce: '/assets/aistudio/batch-commerce_bda372d1.jpg',
    Foundation: '/assets/aistudio/batch-foundation_54e27ff5.jpg',
  },
} as const;

export const PORTAL_NAV_LINKS = [
  { label: 'Batches', href: '#batches' },
  { label: 'Modules', href: '#modules' },
  { label: 'Campus', href: '#campus' },
] as const;

export const ERP_NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', description: 'Daily summary' },
  { id: 'batches', label: 'Batches', description: 'Course schedules' },
  { id: 'students', label: 'Students', description: 'Directory & admissions' },
  { id: 'attendance', label: 'Attendance', description: 'Daily roll call' },
  { id: 'fees', label: 'Fees', description: 'Ledger & receipts' },
  { id: 'timetable', label: 'Timetable', description: 'Weekly lectures' },
];
