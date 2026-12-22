import { LogOut, Menu } from 'lucide-react';
import { ErpRoute, ERP_NAV_ITEMS, SITE_CONFIG } from '../config/site';
import { ErpSession } from '../services/erpService';

interface TopbarProps {
  activeRoute: ErpRoute;
  session: ErpSession;
  onOpenMobileMenu: () => void;
  onLogout: () => void;
  onPrimaryAction?: () => void;
  primaryActionLabel?: string;
}

export function Topbar({
  activeRoute,
  session,
  onOpenMobileMenu,
  onLogout,
  onPrimaryAction,
  primaryActionLabel,
}: TopbarProps) {
  const current = ERP_NAV_ITEMS.find((item) => item.id === activeRoute);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm">
          <span className="truncate font-medium text-slate-500">
            {SITE_CONFIG.shortName}
          </span>
          <span className="text-slate-300" aria-hidden="true">
            /
          </span>
          <h1 className="truncate font-semibold text-slate-900">
            {current?.label ?? 'Overview'}
          </h1>
        </nav>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-medium leading-tight text-slate-900 whitespace-nowrap">
            {session.name}
          </p>
          <p className="text-xs leading-tight text-slate-500 whitespace-nowrap">
            {session.role} · AY {SITE_CONFIG.academicYear}
          </p>
        </div>

        {onPrimaryAction && primaryActionLabel && (
          <button
            type="button"
            onClick={onPrimaryAction}
            className="inline-flex items-center justify-center rounded-lg bg-[#4f46e5] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#4338ca] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4f46e5] whitespace-nowrap shrink-0"
          >
            {primaryActionLabel}
          </button>
        )}

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0"
        >
          <LogOut className="h-4 w-4" />
          <span className="hidden sm:inline">Sign out</span>
        </button>
      </div>
    </header>
  );
}
