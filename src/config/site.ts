export type UserRole = 'teacher' | 'student';

export type TeacherTab = 'dashboard' | 'attendance' | 'materials' | 'fees' | 'messages';
export type StudentTab = 'attendance' | 'materials' | 'fees';

export const SITE_CONFIG = {
  brandName: 'XTN Academy ERP',
  academicYear: '२०२६–२७',
  defaultDate: '2026-12-22',
} as const;

export const GRADES = ['इयत्ता ९ वी', 'इयत्ता १० वी', 'इयत्ता ११ वी', 'इयत्ता १२ वी'] as const;

export const SUBJECTS = [
  'भौतिकशास्त्र (Physics)',
  'रसायनशास्त्र (Chemistry)',
  'गणित (Mathematics)',
  'जीवशास्त्र (Biology)',
  'लेखाशास्त्र (Accountancy)',
  'अर्थशास्त्र (Economics)',
  'विज्ञान (Science)',
] as const;
