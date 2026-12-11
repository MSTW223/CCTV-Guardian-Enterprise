import React, { useState } from 'react';
import {
  Bell,
  ChevronDown,
  Globe,
  Menu,
  Moon,
  Search,
  Shield,
  Sun,
} from 'lucide-react';
import {
  Language,
  NavSection,
  RBACRole,
  SecurityAlert,
  Site,
  ThemeMode,
} from '../types/cctv';
import { translations } from '../i18n/translations';

interface TopBarProps {
  activeSection: NavSection;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  sites: Site[];
  selectedSiteId: string;
  onSelectSite: (siteId: string) => void;
  alerts: SecurityAlert[];
  onNavigate: (section: NavSection) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  lang: Language;
  onToggleLang: () => void;
  activeRole: RBACRole;
  onChangeRole: (role: RBACRole) => void;
  onOpenMobileMenu: () => void;
}

const ROLES: RBACRole[] = ['Super Admin', 'Administrator', 'Auditor', 'Engineer', 'Viewer'];

export const TopBar: React.FC<TopBarProps> = ({
  activeSection,
  searchQuery,
  onSearchChange,
  sites,
  selectedSiteId,
  onSelectSite,
  alerts,
  onNavigate,
  theme,
  onToggleTheme,
  lang,
  onToggleLang,
  activeRole,
  onChangeRole,
  onOpenMobileMenu,
}) => {
  const t = translations[lang];
  const [notifOpen, setNotifOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const openAlerts = alerts.filter((a) => a.status === 'Open');

  return (
    <header className="h-16 px-4 lg:px-6 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4 sticky top-0 z-30 shrink-0 no-print">
      {/* Left Zone: Mobile toggle + Breadcrumb + Site Selector */}
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open menu"
          className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 whitespace-nowrap">
          <span className="font-medium text-slate-900 dark:text-slate-100">{t[activeSection] || activeSection}</span>
          <span aria-hidden="true">/</span>
          <select
            aria-label="Select site"
            value={selectedSiteId}
            onChange={(e) => onSelectSite(e.target.value)}
            className="bg-transparent text-sm text-slate-700 dark:text-slate-300 font-medium focus:outline-none cursor-pointer"
          >
            <option value="ALL" className="bg-white dark:bg-slate-900">
              {t.allSites}
            </option>
            {sites.map((s) => (
              <option key={s.id} value={s.id} className="bg-white dark:bg-slate-900">
                {s.name} ({s.city})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Center Zone: Global Search */}
      <div className="flex-1 max-w-md">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full ps-9 pe-3 py-2 text-sm rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-transparent focus:border-sky-500 focus:bg-white dark:focus:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none transition-colors"
          />
        </div>
      </div>

      {/* Right Zone: Language, Theme, Notifications, User Menu */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onToggleLang}
          title="Switch Language"
          className="px-2.5 py-2 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <Globe className="w-4 h-4" />
          <span>{lang === 'en' ? 'عربي' : 'EN'}</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          title={theme === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          aria-label="Toggle theme"
          className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>

        {/* Notifications Popover */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setUserMenuOpen(false);
            }}
            aria-label="Notifications"
            className="p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 relative shrink-0"
          >
            <Bell className="w-4 h-4" />
            {openAlerts.length > 0 && (
              <span className="absolute -top-0.5 -end-0.5 min-w-4 h-4 px-1 rounded-full bg-rose-600 text-white text-[10px] font-mono tabular-nums flex items-center justify-center">
                {openAlerts.length}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute end-0 mt-2 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg p-3 z-50">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-200 dark:border-slate-800">
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Security Alerts ({openAlerts.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    onNavigate('alerts');
                  }}
                  className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
                >
                  View All
                </button>
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {openAlerts.length === 0 ? (
                  <p className="text-xs text-slate-500 py-4 text-center">No open security alerts.</p>
                ) : (
                  openAlerts.slice(0, 4).map((alert) => (
                    <button
                      key={alert.id}
                      type="button"
                      onClick={() => {
                        setNotifOpen(false);
                        onNavigate('alerts');
                      }}
                      className="w-full text-start p-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors"
                    >
                      <div className="flex items-center justify-between text-xs mb-0.5">
                        <span className="font-medium text-slate-900 dark:text-slate-100 truncate">
                          {alert.deviceName}
                        </span>
                        <span
                          className={`font-medium ${
                            alert.severity === 'Critical'
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          {alert.severity}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                        {alert.title}
                      </p>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User & RBAC Role Menu */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setUserMenuOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-start shrink-0"
          >
            <div className="w-7 h-7 rounded-lg bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-xs font-semibold text-slate-700 dark:text-slate-200">
              TM
            </div>
            <div className="hidden md:block leading-tight">
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 whitespace-nowrap">
                Tariq Al-Mansour
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 whitespace-nowrap">
                {activeRole} · MFA
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {userMenuOpen && (
            <div className="absolute end-0 mt-2 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-lg p-3 z-50">
              <div className="pb-2 mb-2 border-b border-slate-200 dark:border-slate-800">
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5 flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5" />
                  <span>Simulate Active RBAC Role</span>
                </div>
                <div className="space-y-1">
                  {ROLES.map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => {
                        onChangeRole(role);
                        setUserMenuOpen(false);
                      }}
                      className={`w-full text-start px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                        activeRole === role
                          ? 'bg-sky-600/10 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen(false);
                  onNavigate('settings');
                }}
                className="w-full text-start px-2.5 py-1.5 rounded-md text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Security, MFA &amp; Sessions
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
