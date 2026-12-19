import React, { useState } from 'react';
import {
  MapPin,
  Menu,
  X,
  Home,
  Search,
  Map,
  ClipboardList,
  ReceiptText,
  BadgeCheck,
  ArrowLeftRight,
  Bookmark,
  Settings,
  Inbox,
  Calendar,
  RefreshCw,
  PlusCircle,
  FileSpreadsheet,
  ClipboardCheck,
  Route,
  ShieldCheck,
  LayoutDashboard,
  UserCheck,
  Wrench,
  Activity,
  Scale,
  BarChart3,
  History,
  CheckCircle2,
} from 'lucide-react';
import type { AppRole } from '../../types';
import { BrandMark } from './ui';

export interface NavItem {
  id: string;
  label: string;
  shortLabel?: string;
  icon: string;
  badgeCount?: number;
}

export const RESIDENT_NAV: NavItem[] = [
  { id: 'overview', label: 'Overview', shortLabel: 'Overview', icon: 'home' },
  { id: 'find-providers', label: 'Find providers', shortLabel: 'Find', icon: 'search' },
  { id: 'locality-map', label: 'Locality map', icon: 'map' },
  { id: 'my-enquiries', label: 'My enquiries', shortLabel: 'Enquiries', icon: 'assignment' },
  { id: 'quotations', label: 'Quotations', icon: 'quote' },
  { id: 'commitments', label: 'Commitments', shortLabel: 'Jobs', icon: 'verified' },
  { id: 'backup-requests', label: 'Backup requests', icon: 'swap' },
  { id: 'saved-providers', label: 'Saved providers', icon: 'bookmark' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

export const PROVIDER_NAV: NavItem[] = [
  { id: 'overview', label: 'Overview', shortLabel: 'Overview', icon: 'home' },
  { id: 'enquiries', label: 'Enquiries', shortLabel: 'Enquiries', icon: 'inbox' },
  { id: 'quotations', label: 'Quotations', icon: 'quote' },
  { id: 'schedule', label: 'Schedule', shortLabel: 'Schedule', icon: 'calendar' },
  { id: 'job-updates', label: 'Job updates', shortLabel: 'Updates', icon: 'update' },
  { id: 'additional-work', label: 'Additional work', icon: 'add_circle' },
  { id: 'invoicing', label: 'Invoicing', icon: 'receipt' },
  { id: 'reliability-record', label: 'Reliability record', icon: 'fact_check' },
  { id: 'service-lanes', label: 'Service lanes and availability', icon: 'route' },
  { id: 'verification-profile', label: 'Verification and profile', icon: 'shield' },
];

export const OPERATIONS_NAV: NavItem[] = [
  { id: 'overview', label: 'Overview', shortLabel: 'Overview', icon: 'dashboard' },
  { id: 'provider-verification', label: 'Provider verification', shortLabel: 'Verify', icon: 'user_check' },
  { id: 'provider-management', label: 'Provider management', icon: 'wrench' },
  { id: 'localities-lanes', label: 'Localities and lanes', shortLabel: 'Lanes', icon: 'map' },
  { id: 'commitment-monitoring', label: 'Commitment monitoring', shortLabel: 'Jobs', icon: 'activity' },
  { id: 'backups', label: 'Backups', icon: 'swap' },
  { id: 'disputes', label: 'Disputes', icon: 'scale' },
  { id: 'reliability-analytics', label: 'Reliability analytics', icon: 'analytics' },
  { id: 'audit-history', label: 'Audit history', icon: 'history' },
];

function NavIcon({ name, className = 'w-5 h-5' }: { name: string; className?: string }) {
  switch (name) {
    case 'home':
      return <Home className={className} aria-hidden="true" />;
    case 'search':
      return <Search className={className} aria-hidden="true" />;
    case 'map':
      return <Map className={className} aria-hidden="true" />;
    case 'assignment':
      return <ClipboardList className={className} aria-hidden="true" />;
    case 'quote':
      return <ReceiptText className={className} aria-hidden="true" />;
    case 'verified':
      return <BadgeCheck className={className} aria-hidden="true" />;
    case 'swap':
      return <ArrowLeftRight className={className} aria-hidden="true" />;
    case 'bookmark':
      return <Bookmark className={className} aria-hidden="true" />;
    case 'settings':
      return <Settings className={className} aria-hidden="true" />;
    case 'inbox':
      return <Inbox className={className} aria-hidden="true" />;
    case 'calendar':
      return <Calendar className={className} aria-hidden="true" />;
    case 'update':
      return <RefreshCw className={className} aria-hidden="true" />;
    case 'add_circle':
      return <PlusCircle className={className} aria-hidden="true" />;
    case 'receipt':
      return <FileSpreadsheet className={className} aria-hidden="true" />;
    case 'fact_check':
      return <ClipboardCheck className={className} aria-hidden="true" />;
    case 'route':
      return <Route className={className} aria-hidden="true" />;
    case 'shield':
      return <ShieldCheck className={className} aria-hidden="true" />;
    case 'dashboard':
      return <LayoutDashboard className={className} aria-hidden="true" />;
    case 'user_check':
      return <UserCheck className={className} aria-hidden="true" />;
    case 'wrench':
      return <Wrench className={className} aria-hidden="true" />;
    case 'activity':
      return <Activity className={className} aria-hidden="true" />;
    case 'scale':
      return <Scale className={className} aria-hidden="true" />;
    case 'analytics':
      return <BarChart3 className={className} aria-hidden="true" />;
    case 'history':
      return <History className={className} aria-hidden="true" />;
    default:
      return <Home className={className} aria-hidden="true" />;
  }
}

const ROLE_META: Record<
  AppRole,
  {
    label: string;
    actorName: string;
    actorSub: string;
    localityOptions: string[];
    bottomIds: string[];
  }
> = {
  resident: {
    label: 'Resident',
    actorName: 'Meera Nair',
    actorSub: 'Verified resident · Lane 3',
    localityOptions: [
      'Sunrise Nagar · Lanes 3–6',
      'Sunrise Nagar · Lane 3',
      'Sunrise Nagar · Lane 4',
      'Sunrise Nagar · Lane 5',
      'Sunrise Nagar · Lane 6',
    ],
    bottomIds: ['overview', 'find-providers', 'my-enquiries', 'commitments'],
  },
  provider: {
    label: 'Provider',
    actorName: 'Rajan K.',
    actorSub: 'Plumber · Lanes 3 & 4',
    localityOptions: ['Sunrise Nagar · Lanes 3 & 4', 'Sunrise Nagar · Lane 3', 'Sunrise Nagar · Lane 4'],
    bottomIds: ['overview', 'enquiries', 'schedule', 'job-updates'],
  },
  operations: {
    label: 'Operations',
    actorName: 'Kochi Operations',
    actorSub: 'Sunrise Nagar · 16 verified',
    localityOptions: ['Sunrise Nagar · Lanes 3–6', 'All Kochi Localities'],
    bottomIds: ['overview', 'provider-verification', 'localities-lanes', 'commitment-monitoring'],
  },
};

export function ShellLayout({
  role,
  onRoleChange,
  navItems,
  activeRoute,
  onNavigate,
  locality,
  onLocalityChange,
  toast,
  onDismissToast,
  onHome,
  children,
}: {
  role: AppRole;
  onRoleChange: (role: AppRole) => void;
  navItems: NavItem[];
  activeRoute: string;
  onNavigate: (id: string) => void;
  locality: string;
  onLocalityChange: (val: string) => void;
  toast: string | null;
  onDismissToast: () => void;
  onHome?: () => void;
  children: React.ReactNode;
}) {
  const [moreOpen, setMoreOpen] = useState(false);
  const meta = ROLE_META[role];
  const bottomItems = meta.bottomIds
    .map((id) => navItems.find((n) => n.id === id))
    .filter((n): n is NavItem => Boolean(n));

  const isBottomMoreActive = !meta.bottomIds.includes(activeRoute);

  const handleNavClick = (id: string) => {
    onNavigate(id);
    setMoreOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex bg-background text-on-background">
      {/* Desktop Sidebar (256px) */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 bg-surface border-r border-outline min-h-screen sticky top-0 h-screen flex-col justify-between p-4">
        <div className="flex flex-col gap-6 min-h-0 overflow-y-auto">
          <div className="flex items-center gap-3 px-2 pt-1">
            <BrandMark />
            <div className="min-w-0">
              <span className="text-[16px] leading-[22px] font-semibold text-on-surface block">
                Nearwise
              </span>
              <span className="text-[12px] leading-[14px] font-semibold text-on-surface-muted block">
                {meta.label}
              </span>
            </div>
          </div>

          <nav aria-label={`${meta.label} navigation`} className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = item.id === activeRoute;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full flex items-center justify-between gap-2 min-h-[42px] px-3 py-2 rounded-[8px] text-left transition-colors ${
                    active
                      ? 'bg-positive-container text-on-positive-container font-semibold'
                      : 'text-on-surface-muted hover:bg-surface-subtle hover:text-on-surface'
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <NavIcon name={item.icon} className="w-[18px] h-[18px] shrink-0" />
                    <span className="text-[14px] leading-[20px] font-semibold truncate">
                      {item.label}
                    </span>
                  </span>
                  {item.badgeCount && item.badgeCount > 0 ? (
                    <span className="text-[12px] font-semibold tabular-nums text-on-warning-container bg-warning-container px-1.5 py-0.5 rounded-[4px] shrink-0">
                      {item.badgeCount}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer: Active Actor + Workspace Switcher */}
        <div className="pt-4 border-t border-outline flex flex-col gap-3">
          <div className="px-2">
            <p className="text-[14px] font-semibold text-on-surface">{meta.actorName}</p>
            <p className="text-[12px] text-on-surface-muted">{meta.actorSub}</p>
          </div>
          <div
            role="tablist"
            aria-label="Switch workspace"
            className="grid grid-cols-3 gap-1 p-1 rounded-[8px] bg-surface-subtle border border-outline"
          >
            {(['resident', 'provider', 'operations'] as AppRole[]).map((r) => (
              <button
                key={r}
                type="button"
                role="tab"
                aria-selected={role === r}
                onClick={() => onRoleChange(r)}
                className={`min-h-[30px] px-1 rounded-[6px] text-[11px] font-semibold whitespace-nowrap transition-colors ${
                  role === r
                    ? 'bg-surface text-on-surface border border-outline shadow-xs'
                    : 'text-on-surface-muted hover:text-on-surface'
                }`}
              >
                {r === 'resident' ? 'Resident' : r === 'provider' ? 'Provider' : 'Ops'}
              </button>
            ))}
          </div>
          {onHome && (
            <button
              type="button"
              onClick={onHome}
              className="text-[12px] font-semibold text-on-surface-muted hover:text-on-surface text-left px-2"
            >
              ← Nearwise home
            </button>
          )}
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Top Header (56px mobile, 64px desktop) */}
        <header className="bg-surface border-b border-outline h-14 lg:h-16 px-4 lg:px-6 flex items-center justify-between gap-3 sticky top-0 z-20">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              aria-label="Open menu"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-[8px] border border-outline text-on-surface hover:bg-surface-subtle shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="lg:hidden">
              <BrandMark size="sm" />
            </div>
            <div className="flex items-center gap-1.5 min-w-0">
              <MapPin className="w-4 h-4 text-primary hidden sm:block shrink-0" aria-hidden="true" />
              <label htmlFor={`locality-select-${role}`} className="sr-only">
                Locality
              </label>
              <select
                id={`locality-select-${role}`}
                value={meta.localityOptions.includes(locality) ? locality : meta.localityOptions[0]}
                onChange={(e) => onLocalityChange(e.target.value)}
                className="bg-surface-subtle border border-outline rounded-[8px] px-2.5 py-1.5 text-[12px] sm:text-[13px] font-semibold text-on-surface max-w-[165px] sm:max-w-none truncate"
              >
                {meta.localityOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-[13px] text-on-surface-muted tabular-nums whitespace-nowrap">
              Sun 20 Dec, 15:45
            </span>
            <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-positive-container text-on-positive-container text-[12px] font-semibold whitespace-nowrap shrink-0">
              Prototype data
            </span>
          </div>
        </header>

        {/* Main Workspace Container */}
        <main className="flex-1 p-4 sm:p-6 pb-24 lg:pb-10 max-w-[1200px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Fixed Mobile Bottom Navigation (64px) */}
      <nav
        aria-label={`${meta.label} bottom navigation`}
        className="lg:hidden fixed bottom-0 inset-x-0 bg-surface border-t border-outline h-16 grid grid-cols-5 z-20"
      >
        {bottomItems.map((item) => {
          const active = activeRoute === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => handleNavClick(item.id)}
              className={`flex flex-col items-center justify-center gap-1 min-h-[44px] ${
                active ? 'text-primary' : 'text-on-surface-muted'
              }`}
            >
              <NavIcon name={item.icon} className="w-5 h-5" />
              <span className="text-[11px] leading-[12px] font-semibold whitespace-nowrap">
                {item.shortLabel || item.label}
              </span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMoreOpen(true)}
          aria-current={isBottomMoreActive ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-1 min-h-[44px] ${
            isBottomMoreActive || moreOpen ? 'text-primary' : 'text-on-surface-muted'
          }`}
        >
          <Menu className="w-5 h-5" aria-hidden="true" />
          <span className="text-[11px] leading-[12px] font-semibold whitespace-nowrap">More</span>
        </button>
      </nav>

      {/* Mobile More / Full Destination Sheet */}
      {moreOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-on-background/40 backdrop-blur-[2px] flex items-end"
          onClick={() => setMoreOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="All navigation destinations"
        >
          <div
            className="bg-surface border-t border-outline rounded-t-[16px] w-full max-h-[85vh] overflow-y-auto p-4 pb-8 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 bg-outline-strong rounded-full mx-auto" />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[16px] font-semibold text-on-surface">{meta.actorName}</p>
                <p className="text-[12px] text-on-surface-muted">{meta.actorSub}</p>
              </div>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close navigation menu"
                className="w-9 h-9 inline-flex items-center justify-center rounded-[8px] border border-outline text-on-surface"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Role switcher */}
            <div className="grid grid-cols-3 gap-1 p-1 rounded-[8px] bg-surface-subtle border border-outline">
              {(['resident', 'provider', 'operations'] as AppRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    onRoleChange(r);
                    setMoreOpen(false);
                  }}
                  className={`min-h-[38px] px-2 rounded-[6px] text-[12px] font-semibold ${
                    role === r
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-muted hover:text-on-surface'
                  }`}
                >
                  {r === 'resident' ? 'Resident' : r === 'provider' ? 'Provider' : 'Operations'}
                </button>
              ))}
            </div>

            {onHome && (
              <button
                type="button"
                onClick={onHome}
                className="min-h-[40px] px-3 rounded-[8px] border border-outline text-[13px] font-semibold text-primary text-left hover:bg-surface-subtle"
              >
                ← Nearwise home
              </button>
            )}

            <div className="flex flex-col gap-1">
              <p className="text-[12px] font-semibold text-on-surface-muted px-2 pb-1">
                All {meta.label} Destinations ({navItems.length})
              </p>
              {navItems.map((item) => {
                const active = activeRoute === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNavClick(item.id)}
                    className={`w-full flex items-center justify-between gap-3 min-h-[44px] px-3 rounded-[8px] text-left ${
                      active
                        ? 'bg-positive-container text-on-positive-container'
                        : 'text-on-surface hover:bg-surface-subtle'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <NavIcon name={item.icon} className="w-5 h-5" />
                      <span className="text-[14px] font-semibold">{item.label}</span>
                    </span>
                    {item.badgeCount && item.badgeCount > 0 ? (
                      <span className="text-[12px] font-semibold tabular-nums bg-warning-container text-on-warning-container px-2 py-0.5 rounded-[4px]">
                        {item.badgeCount}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Subtle Toast Confirmation */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 right-4 left-4 sm:left-auto z-50 flex items-center gap-2.5 bg-primary-action text-on-primary-action px-4 py-3 rounded-[8px] shadow-lg max-w-md"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 text-sage" aria-hidden="true" />
          <span className="text-[13px] font-semibold flex-1">{toast}</span>
          <button
            type="button"
            onClick={onDismissToast}
            aria-label="Dismiss notification"
            className="text-on-primary-action/80 hover:text-on-primary-action shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
