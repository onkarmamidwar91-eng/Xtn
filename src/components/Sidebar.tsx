import {
  BookOpen,
  CalendarDays,
  CheckSquare,
  GraduationCap,
  LayoutDashboard,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { ErpRoute, ERP_NAV_ITEMS, SITE_CONFIG } from '../config/site';

interface SidebarProps {
  activeRoute: ErpRoute;
  mobileOpen: boolean;
  onSelectRoute: (route: ErpRoute) => void;
  onCloseMobile: () => void;
}

const ROUTE_ICONS: Record<ErpRoute, typeof LayoutDashboard> = {
  overview: LayoutDashboard,
  batches: BookOpen,
  students: Users,
  attendance: CheckSquare,
  fees: Wallet,
  timetable: CalendarDays,
};

export function Sidebar({
  activeRoute,
  mobileOpen,
  onSelectRoute,
  onCloseMobile,
}: SidebarProps) {
  const navContent = (
    <div className="flex h-full flex-col bg-white">
      <div className="flex h-16 items-center justify-between border-b border-slate-200 px-5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#4f46e5] text-white">
            <GraduationCap className="h-4 w-4" />
          </div>
          <span className="truncate font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
            {SITE_CONFIG.shortName}
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 p-3" aria-label="Primary">
        {ERP_NAV_ITEMS.map((item) => {
          const Icon = ROUTE_ICONS[item.id];
          const isActive = item.id === activeRoute;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectRoute(item.id);
                onCloseMobile();
              }}
              aria-current={isActive ? 'page' : undefined}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors whitespace-nowrap ${
                isActive
                  ? 'bg-[#eef2ff] text-[#4338ca]'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isActive ? 'text-[#4f46e5]' : 'text-slate-400'
                }`}
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="border-t border-slate-200 px-5 py-4">
        <p className="text-xs font-medium text-slate-900">
          Academic Year {SITE_CONFIG.academicYear}
        </p>
        <p className="mt-0.5 text-xs text-slate-500">
          {SITE_CONFIG.campusAddress}
        </p>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-60 shrink-0 border-r border-slate-200 bg-white lg:block">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <button
            type="button"
            aria-label="Close overlay"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-900/40"
          />
          <aside className="relative z-10 h-full w-64 max-w-[82vw] border-r border-slate-200 bg-white shadow-xl">
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
