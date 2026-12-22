import { FormEvent, useState } from 'react';
import { ArrowRight, BookOpen, CalendarDays, CheckSquare, ShieldCheck, Wallet } from 'lucide-react';
import { PORTAL_NAV_LINKS, SITE_CONFIG, UserRole } from '../config/site';
import { Batch } from '../mocks/erpData';
import { formatCurrencyINR } from '../services/erpService';
import { PortalImage } from '../components/PortalImage';

interface LoginPortalPageProps {
  batches: Batch[];
  onSignIn: (credentials: { email: string; name: string; role: UserRole }) => void;
}

const ROLE_PRESETS: Record<UserRole, { name: string; email: string }> = {
  Admin: { name: 'Onkar Mamidwar', email: 'admin@xtnacademy.edu.in' },
  Faculty: { name: 'Dr. Arvind Kulkarni', email: 'arvind.k@xtnacademy.edu.in' },
  Student: { name: 'Aarav Patil', email: 'aarav.patil@student.xtn.edu.in' },
};

const MODULES = [
  {
    icon: BookOpen,
    title: 'Batch & Course Operations',
    summary:
      'Organize Science, Commerce, and Foundation cohorts with room schedules, faculty assignments, and seat capacity.',
  },
  {
    icon: CheckSquare,
    title: 'Daily Attendance Roll Call',
    summary:
      'Mark present, absent, or late status by batch in seconds and review live daily attendance percentages.',
  },
  {
    icon: Wallet,
    title: 'Fee Ledger & Receipts',
    summary:
      'Track annual tuition, installments, partial balances, overdue dues, and printable payment receipts.',
  },
  {
    icon: CalendarDays,
    title: 'Weekly Lecture Timetable',
    summary:
      'Publish synchronized lecture slots, practical lab reviews, and Saturday mock tests across every stream.',
  },
];

export function LoginPortalPage({ batches, onSignIn }: LoginPortalPageProps) {
  const [role, setRole] = useState<UserRole>('Admin');
  const [email, setEmail] = useState(ROLE_PRESETS.Admin.email);
  const [password, setPassword] = useState('••••••••••');
  const [selectedBatchId, setSelectedBatchId] = useState<string | null>(null);
  const [error, setError] = useState('');

  const handleRoleSwitch = (nextRole: UserRole) => {
    setRole(nextRole);
    setEmail(ROLE_PRESETS[nextRole].email);
    setError('');
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setError('Enter a valid campus email address.');
      return;
    }
    setError('');
    onSignIn({
      email: trimmedEmail,
      name: ROLE_PRESETS[role].name,
      role,
    });
  };

  const focusLogin = (batchId?: string) => {
    if (batchId) {
      setSelectedBatchId(batchId);
    }
    const el = document.getElementById('portal-login-card');
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const emailInput = document.getElementById('portal-email-input') as HTMLInputElement | null;
    emailInput?.focus({ preventScroll: true });
  };

  const selectedBatch = batches.find((b) => b.id === selectedBatchId);

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900">
      {/* Top Bar Contract: 1-line brand — 3 concise links — 1 primary action */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-[#252175] whitespace-nowrap shrink-0"
          >
            {SITE_CONFIG.brandName}
          </a>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
            {PORTAL_NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-[#4f46e5] whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => focusLogin()}
            className="rounded-lg bg-[#4f46e5] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#4338ca] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5] whitespace-nowrap shrink-0"
          >
            Open workspace
          </button>
        </div>
      </header>

      {/* Hero + Sign-in Split using exact uploaded .auth-canvas-gradient and .auth-portrait-mask */}
      <section id="top" className="auth-canvas-gradient overflow-hidden text-white">
        <div className="mx-auto grid max-w-6xl items-stretch gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-16">
          {/* Left: Headline & Portal Visual */}
          <div className="flex flex-col justify-between lg:col-span-7">
            <div className="max-w-xl">
              <p className="text-sm font-medium text-indigo-100">
                Digital Campus Portal · Academic Year {SITE_CONFIG.academicYear}
              </p>
              <h1 className="mt-3 text-balance font-display text-4xl font-bold leading-[1.1] tracking-tight text-white sm:text-5xl">
                Run every batch, roll call, and fee ledger in one place
              </h1>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-indigo-100/95">
                Built for coaching institutes managing Science, Commerce, and
                Foundation tracks with fast daily operations and clear student records.
              </p>
            </div>

            <div className="relative mt-8 flex items-end justify-between gap-6">
              <div className="hidden space-y-5 pb-4 sm:block">
                <div>
                  <p className="font-mono text-2xl font-semibold tabular-nums text-white">
                    3 Streams
                  </p>
                  <p className="text-xs text-indigo-100/90">
                    Science · Commerce · Foundation
                  </p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-semibold tabular-nums text-white">
                    126 / 143
                  </p>
                  <p className="text-xs text-indigo-100/90">
                    Seats filled across active batches
                  </p>
                </div>
                <div>
                  <p className="font-mono text-2xl font-semibold tabular-nums text-white">
                    91.2%
                  </p>
                  <p className="text-xs text-indigo-100/90">
                    Average daily attendance rate
                  </p>
                </div>
              </div>

              <div className="relative ml-auto w-full max-w-[330px] animate-float-slow sm:max-w-[350px]">
                <PortalImage
                  src={SITE_CONFIG.heroImage}
                  alt="Smiling XTN Academy student holding notebooks and a tablet"
                  fallbackTitle="XTN Academy Student"
                  className="auth-portrait-mask aspect-square w-full object-cover object-top"
                />
              </div>
            </div>
          </div>

          {/* Right: Sign-in Card */}
          <div className="flex items-center lg:col-span-5">
            <div
              id="portal-login-card"
              className="w-full rounded-2xl border border-white/15 bg-white p-6 text-slate-900 shadow-2xl sm:p-8"
            >
              <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
                Sign in to portal
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Select a workspace role to explore live ERP data.
              </p>

              {selectedBatch && (
                <p className="mt-3 rounded-lg bg-[#eef2ff] px-3 py-2 text-xs font-medium text-[#4338ca]">
                  Selected batch: {selectedBatch.code} · {selectedBatch.name}
                </p>
              )}

              <div
                className="mt-5 grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1"
                role="tablist"
                aria-label="Workspace role"
              >
                {(['Admin', 'Faculty', 'Student'] as UserRole[]).map((option) => {
                  const active = role === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => handleRoleSwitch(option)}
                      className={`rounded-md px-3 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-white text-[#252175] shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>

              <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                <div>
                  <label
                    htmlFor="portal-email-input"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Campus email
                  </label>
                  <input
                    id="portal-email-input"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@xtnacademy.edu.in"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]/20"
                  />
                </div>

                <div>
                  <label
                    htmlFor="portal-password-input"
                    className="block text-xs font-semibold text-slate-700"
                  >
                    Password
                  </label>
                  <input
                    id="portal-password-input"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition-colors focus:border-[#4f46e5] focus:ring-2 focus:ring-[#4f46e5]/20"
                  />
                </div>

                {error && (
                  <p className="text-xs font-medium text-[#dc2b53]" role="alert">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#f03d65] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#dc2b53] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f03d65]"
                >
                  <span>Continue as {role}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>

              <div className="mt-5 flex items-start gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#4f46e5]" />
                <span>
                  Running in local workspace mode. Changes are saved in your browser
                  until connected to the Django REST API.
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Active Batches Showcase with the 3 uploaded photographs */}
      <section id="batches" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold text-[#4f46e5]">
              Academic Programs
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold tracking-tight text-slate-900">
              Active coaching batches
            </h2>
          </div>
          <p className="max-w-md text-sm text-slate-600">
            Select any batch below to open the campus portal and manage enrolled
            students, attendance, and tuition records.
          </p>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {batches.map((batch) => (
            <article
              key={batch.id}
              className="flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition-colors hover:border-indigo-200"
            >
              <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                <PortalImage
                  src={batch.imageUrl}
                  alt={`${batch.stream} batch classroom at XTN Academy`}
                  fallbackTitle={batch.name}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs text-slate-500">
                  {batch.stream} · {batch.grade} · {batch.code}
                </p>
                <h3 className="mt-1.5 font-display text-lg font-bold text-slate-900">
                  {batch.name}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                  {batch.description}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-600">
                  <span className="font-mono font-medium tabular-nums text-slate-900">
                    {formatCurrencyINR(batch.annualFee)}/yr
                  </span>
                  <span className="tabular-nums">
                    {batch.enrolled}/{batch.capacity} seats
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => focusLogin(batch.id)}
                  className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-[#252175] transition-colors hover:border-[#4f46e5] hover:bg-[#eef2ff] whitespace-nowrap"
                >
                  <span>Manage batch</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Core Modules */}
      <section id="modules" className="border-t border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold text-[#4f46e5]">ERP Modules</p>
          <h2 className="mt-1 max-w-xl text-balance font-display text-3xl font-bold tracking-tight text-slate-900">
            Academic, administrative, and fee operations in one workspace
          </h2>

          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {MODULES.map((mod) => {
              const Icon = mod.icon;
              return (
                <div key={mod.title} className="space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#eef2ff] text-[#4f46e5]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {mod.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-slate-600">
                    {mod.summary}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="campus" className="border-t border-slate-200 bg-[#f8fafc] py-10">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-4 px-4 text-sm text-slate-600 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <p className="font-display font-bold text-[#252175]">
              {SITE_CONFIG.brandName}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              {SITE_CONFIG.campusAddress} · {SITE_CONFIG.contactPhone} ·{' '}
              {SITE_CONFIG.contactEmail}
            </p>
          </div>
          <p className="text-xs text-slate-500">
            © 2026 {SITE_CONFIG.shortName}
          </p>
        </div>
      </footer>
    </div>
  );
}
