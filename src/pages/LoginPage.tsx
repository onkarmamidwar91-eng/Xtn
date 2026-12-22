import { FormEvent, useState } from 'react';
import { ArrowLeft, GraduationCap, KeyRound, User, UserCheck } from 'lucide-react';
import { MR } from '../config/mr';
import { SITE_CONFIG, UserRole } from '../config/site';
import { StudentRecord } from '../mocks/erpData';
import { UserSession } from '../services/erpService';

interface LoginPageProps {
  students: StudentRecord[];
  onSignIn: (session: UserSession) => void;
}

export function LoginPage({ students, onSignIn }: LoginPageProps) {
  const [role, setRole] = useState<UserRole>('teacher');
  const [identifier, setIdentifier] = useState('teacher@xtnacademy.in');
  const [password, setPassword] = useState('••••••••');
  const [error, setError] = useState('');

  const [recoveryMode, setRecoveryMode] = useState(false);
  const [recoveryInput, setRecoveryInput] = useState('');
  const [recoverySent, setRecoverySent] = useState('');
  const [recoveryError, setRecoveryError] = useState('');

  const switchRole = (next: UserRole) => {
    setRole(next);
    setError('');
    setRecoveryMode(false);
    if (next === 'teacher') {
      setIdentifier('teacher@xtnacademy.in');
    } else {
      setIdentifier(students[0]?.rollNo ?? 'XTN-12-001');
    }
  };

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = identifier.trim();
    if (!cleaned) {
      setError(MR.auth.invalidIdentifier);
      return;
    }
    setError('');

    if (role === 'teacher') {
      onSignIn({
        role: 'teacher',
        name: 'डॉ. अरविंद कुलकर्णी',
        identifier: cleaned,
      });
      return;
    }

    const q = cleaned.toLowerCase();
    const match =
      students.find(
        (s) =>
          s.rollNo.toLowerCase() === q ||
          s.email.toLowerCase() === q ||
          s.phone === cleaned,
      ) ?? students[0];

    onSignIn({
      role: 'student',
      name: match.name,
      identifier: match.rollNo,
      studentId: match.id,
    });
  };

  const handleRecovery = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = recoveryInput.trim();
    if (!cleaned) {
      setRecoveryError(MR.auth.invalidIdentifier);
      return;
    }
    setRecoveryError('');
    setRecoverySent(cleaned);
  };

  return (
    <div className="auth-canvas-gradient flex min-h-screen items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-md rounded-2xl border border-white/15 bg-white p-6 text-slate-900 shadow-2xl sm:p-8">
        {/* Internal Brand Identity */}
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#4f46e5] text-white">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate font-display text-xl font-bold tracking-tight text-[#252175]">
              {MR.brand.name}
            </h1>
            <p className="text-xs text-slate-500">
              {MR.brand.subtitle} · {SITE_CONFIG.academicYear}
            </p>
          </div>
        </div>

        {!recoveryMode ? (
          <>
            <div className="mt-6">
              <h2 className="font-display text-lg font-bold text-slate-900">
                {MR.auth.heading}
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                {MR.auth.subheading}
              </p>
            </div>

            {/* Dedicated Role Tabs: Teacher & Student only */}
            <div
              className="mt-5 grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1.5"
              role="tablist"
              aria-label="लॉगिन भूमिका"
            >
              <button
                type="button"
                role="tab"
                aria-selected={role === 'teacher'}
                onClick={() => switchRole('teacher')}
                className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                  role === 'teacher'
                    ? 'bg-white text-[#252175] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <UserCheck className="h-4 w-4 shrink-0" />
                <span>{MR.auth.teacherTab}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={role === 'student'}
                onClick={() => switchRole('student')}
                className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold transition-colors whitespace-nowrap ${
                  role === 'student'
                    ? 'bg-white text-[#252175] shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <User className="h-4 w-4 shrink-0" />
                <span>{MR.auth.studentTab}</span>
              </button>
            </div>

            <form onSubmit={handleLogin} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="login-identifier"
                  className="block text-sm font-medium text-slate-700"
                >
                  {MR.auth.identifierLabel}
                </label>
                <input
                  id="login-identifier"
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={
                    role === 'teacher'
                      ? MR.auth.identifierPlaceholderTeacher
                      : MR.auth.identifierPlaceholderStudent
                  }
                  className="mt-1.5 min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]/20"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="login-password"
                    className="block text-sm font-medium text-slate-700"
                  >
                    {MR.auth.passwordLabel}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setRecoveryMode(true);
                      setRecoveryInput(identifier);
                      setRecoverySent('');
                      setRecoveryError('');
                    }}
                    className="text-xs font-semibold text-[#4f46e5] hover:text-[#4338ca] whitespace-nowrap"
                  >
                    {MR.auth.forgotPassword}
                  </button>
                </div>
                <input
                  id="login-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={MR.auth.passwordPlaceholder}
                  className="mt-1.5 min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]/20"
                />
              </div>

              {error && (
                <p className="text-xs font-medium text-[#dc2b53]" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#4f46e5] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#4338ca] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5]"
              >
                {MR.auth.signInBtn}
              </button>
            </form>
          </>
        ) : (
          <div className="mt-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#eef2ff] text-[#4f46e5]">
                <KeyRound className="h-4 w-4" />
              </div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                {MR.auth.recoveryTitle}
              </h2>
            </div>

            <p className="text-sm leading-relaxed text-slate-600">
              {MR.auth.recoveryDesc}
            </p>

            <form onSubmit={handleRecovery} className="space-y-4">
              <div>
                <label
                  htmlFor="recovery-input"
                  className="block text-sm font-medium text-slate-700"
                >
                  {MR.auth.recoveryInputLabel}
                </label>
                <input
                  id="recovery-input"
                  type="text"
                  value={recoveryInput}
                  onChange={(e) => setRecoveryInput(e.target.value)}
                  placeholder="98XXXXXXXX / email@xtnacademy.in"
                  className="mt-1.5 min-h-[46px] w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]/20"
                />
              </div>

              {recoveryError && (
                <p className="text-xs font-medium text-[#dc2b53]" role="alert">
                  {recoveryError}
                </p>
              )}

              {recoverySent && (
                <p
                  role="status"
                  className="rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800"
                >
                  {MR.auth.recoverySuccess} <span className="font-mono">{recoverySent}</span>
                </p>
              )}

              <button
                type="submit"
                className="inline-flex min-h-[46px] w-full items-center justify-center rounded-xl bg-[#4f46e5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#4338ca]"
              >
                {MR.auth.recoverySubmit}
              </button>
            </form>

            <button
              type="button"
              onClick={() => setRecoveryMode(false)}
              className="inline-flex min-h-[40px] items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{MR.auth.backToLogin}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
