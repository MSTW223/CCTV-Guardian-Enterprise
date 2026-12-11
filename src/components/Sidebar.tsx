import React from 'react';
import {
  AlertTriangle,
  Bell,
  Camera,
  Code2,
  FileBarChart2,
  HardDrive,
  LayoutDashboard,
  Network,
  Server,
  Settings,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { Language, NavSection } from '../types/cctv';
import { translations } from '../i18n/translations';

interface SidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  openAlertsCount: number;
  criticalVulnsCount: number;
  lang: Language;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeSection,
  onSelectSection,
  openAlertsCount,
  criticalVulnsCount,
  lang,
  mobileOpen,
  onCloseMobile,
}) => {
  const t = translations[lang];

  const primaryItems: { id: NavSection; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'dashboard', label: t.dashboard, icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'assets', label: t.assets, icon: <Server className="w-4 h-4" /> },
    { id: 'cameras', label: t.cameras, icon: <Camera className="w-4 h-4" /> },
    { id: 'dvr', label: t.dvr, icon: <HardDrive className="w-4 h-4" /> },
    { id: 'nvr', label: t.nvr, icon: <Server className="w-4 h-4" /> },
    { id: 'topology', label: t.topology, icon: <Network className="w-4 h-4" /> },
    {
      id: 'vulnerabilities',
      label: t.vulnerabilities,
      icon: <ShieldAlert className="w-4 h-4" />,
      count: criticalVulnsCount,
    },
  ];

  const governanceItems: { id: NavSection; label: string; icon: React.ReactNode; count?: number }[] = [
    { id: 'compliance', label: t.compliance, icon: <ShieldCheck className="w-4 h-4" /> },
    { id: 'reports', label: t.reports, icon: <FileBarChart2 className="w-4 h-4" /> },
    { id: 'alerts', label: t.alerts, icon: <Bell className="w-4 h-4" />, count: openAlertsCount },
    { id: 'settings', label: t.settings, icon: <Settings className="w-4 h-4" /> },
    { id: 'blueprint', label: t.blueprint, icon: <Code2 className="w-4 h-4" /> },
  ];

  const renderNavItem = (item: { id: NavSection; label: string; icon: React.ReactNode; count?: number }) => {
    const isActive = activeSection === item.id;
    return (
      <button
        key={item.id}
        type="button"
        onClick={() => {
          onSelectSection(item.id);
          onCloseMobile();
        }}
        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
          isActive
            ? 'bg-sky-600/10 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300'
            : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-slate-100'
        }`}
      >
        <span className="flex items-center gap-3 truncate">
          <span className={isActive ? 'text-sky-600 dark:text-sky-400' : 'text-slate-400 dark:text-slate-500'}>
            {item.icon}
          </span>
          <span className="truncate">{item.label}</span>
        </span>
        {typeof item.count === 'number' && item.count > 0 && (
          <span className="text-xs font-mono tabular-nums text-rose-600 dark:text-rose-400 font-semibold">
            {item.count}
          </span>
        )}
      </button>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-slate-900 border-e border-slate-200 dark:border-slate-800 w-64 shrink-0">
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800 shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-sky-600 dark:bg-sky-500 flex items-center justify-center text-white shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <span className="font-semibold text-sm tracking-tight text-slate-900 dark:text-slate-100 truncate">
            CCTV Guardian
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation"
          className="lg:hidden p-1.5 rounded-md text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <div>
          <div className="px-3 mb-2 text-xs font-medium text-slate-400 dark:text-slate-500">
            {t.operationalGroup}
          </div>
          <div className="space-y-1">{primaryItems.map(renderNavItem)}</div>
        </div>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
          <div className="px-3 mb-2 text-xs font-medium text-slate-400 dark:text-slate-500">
            {t.governanceGroup}
          </div>
          <div className="space-y-1">{governanceItems.map(renderNavItem)}</div>
        </div>
      </nav>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block h-screen sticky top-0 shrink-0 no-print">
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}
    </>
  );
};
