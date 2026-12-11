import React, { useEffect, useMemo, useState } from 'react';
import {
  ActiveSession,
  AuditLogEntry,
  CorrelationMatch,
  Language,
  NavSection,
  RBACRole,
  RiskBreakdown,
  SecurityAlert,
  SurveillanceDevice,
  ThemeMode,
} from './types/cctv';
import {
  calculateDeviceRiskScore,
  complianceControls,
  correlateDeviceVulnerabilities,
  initialAlerts,
  initialAuditLogs,
  initialDevices,
  initialSessions,
  initialSites,
  initialUsers,
} from './data/seedData';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { DashboardView } from './components/DashboardView';
import { AssetsView, DiscoveryModal } from './components/AssetsView';
import { DeviceDetailsModal } from './components/DeviceDetailsModal';
import { TopologyView } from './components/TopologyView';
import { VulnerabilitiesView } from './components/VulnerabilitiesView';
import { ComplianceView } from './components/ComplianceView';
import { ReportsView } from './components/ReportsView';
import { AlertsView } from './components/AlertsView';
import { SettingsView } from './components/SettingsView';
import { BlueprintView } from './components/BlueprintView';

const STORAGE_KEY = 'cctv_guardian_enterprise_state_v1';

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [lang, setLang] = useState<Language>('en');
  const [mobileOpen, setMobileOpen] = useState(false);

  const [selectedSiteId, setSelectedSiteId] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeRole, setActiveRole] = useState<RBACRole>('Super Admin');

  const [devices, setDevices] = useState<SurveillanceDevice[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.devices) && parsed.devices.length > 0) return parsed.devices;
      }
    } catch {
      // fallback to seed
    }
    return initialDevices;
  });

  const [alerts, setAlerts] = useState<SecurityAlert[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.alerts)) return parsed.alerts;
      }
    } catch {
      // fallback
    }
    return initialAlerts;
  });

  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(initialAuditLogs);
  const [sessions, setSessions] = useState<ActiveSession[]>(initialSessions);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
  const [discoveryModalOpen, setDiscoveryModalOpen] = useState(false);

  // Sync Dark/Light theme class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [theme]);

  // Sync RTL/LTR direction on <html>
  useEffect(() => {
    const root = document.documentElement;
    root.dir = lang === 'ar' ? 'rtl' : 'ltr';
    root.lang = lang;
  }, [lang]);

  // Persist operational state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ devices, alerts }));
    } catch {
      // ignore storage quota errors
    }
  }, [devices, alerts]);

  const canMutate =
    activeRole === 'Super Admin' || activeRole === 'Administrator' || activeRole === 'Engineer';

  // Filter devices by Site & Global Search
  const scopedDevices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return devices.filter((d) => {
      if (selectedSiteId !== 'ALL' && d.siteId !== selectedSiteId) return false;
      if (!q) return true;
      return (
        d.name.toLowerCase().includes(q) ||
        d.id.toLowerCase().includes(q) ||
        d.ip.toLowerCase().includes(q) ||
        d.mac.toLowerCase().includes(q) ||
        d.vendor.toLowerCase().includes(q) ||
        d.model.toLowerCase().includes(q) ||
        d.firmware.toLowerCase().includes(q)
      );
    });
  }, [devices, selectedSiteId, searchQuery]);

  // Live Correlation Engine & Risk Scoring Engine
  const { correlationsByDevice, riskByDevice, complianceScore } = useMemo(() => {
    const corrMap: Record<string, CorrelationMatch[]> = {};
    const riskMap: Record<string, RiskBreakdown> = {};

    devices.forEach((d) => {
      const matches = correlateDeviceVulnerabilities(d);
      corrMap[d.id] = matches;
      riskMap[d.id] = calculateDeviceRiskScore(d, matches);
    });

    // Calculate Compliance Score across scopedDevices
    let totalChecks = 0;
    let passedChecks = 0;
    scopedDevices.forEach((d) => {
      const m = corrMap[d.id] || [];
      complianceControls.forEach((ctrl) => {
        totalChecks += 1;
        let ok = false;
        if (ctrl.checkKey === 'https_tls') {
          ok = d.security.httpsEnabled && (d.security.tlsVersion === 'TLS 1.2' || d.security.tlsVersion === 'TLS 1.3');
        } else if (ctrl.checkKey === 'upnp_disabled') ok = !d.security.upnpEnabled;
        else if (ctrl.checkKey === 'password_policy') ok = d.security.passwordPolicyCompliant;
        else if (ctrl.checkKey === 'no_critical_cve') {
          ok = !m.some((x) => x.matchStatus === 'Confirmed Match' && x.vulnerability.severity === 'Critical');
        } else if (ctrl.checkKey === 'rtsp_auth') ok = d.security.rtspExposure !== 'Unauthenticated / Exposed';
        else if (ctrl.checkKey === 'p2p_disabled') ok = !d.security.p2pEnabled && !d.security.cloudServicesEnabled;
        else if (ctrl.checkKey === 'firmware_currency') ok = !d.unsupportedHardware && d.firmware === d.latestFirmware;
        else if (ctrl.checkKey === 'onvif_auth') ok = d.security.onvifAuthMode !== 'Anonymous Allowed';
        if (ok) passedChecks += 1;
      });
    });

    const compPct = totalChecks > 0 ? Math.round((passedChecks / totalChecks) * 100) : 100;
    return { correlationsByDevice: corrMap, riskByDevice: riskMap, complianceScore: compPct };
  }, [devices, scopedDevices]);

  const appendAudit = (action: string, target: string, outcome: 'Success' | 'Denied' = 'Success') => {
    setAuditLogs((prev) => [
      {
        id: `AUD-${Date.now()}`,
        timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
        actorEmail: 't.almansour@cctvguardian.io',
        actorRole: activeRole,
        action,
        target,
        ipAddress: '10.10.2.14',
        outcome,
      },
      ...prev,
    ]);
  };

  const handleDiscoverComplete = (newDevice: SurveillanceDevice) => {
    setDevices((prev) => [newDevice, ...prev]);
    setAlerts((prev) => [
      {
        id: `ALT-${Date.now()}`,
        type: 'New Device',
        severity: 'Medium',
        deviceId: newDevice.id,
        deviceName: newDevice.name,
        siteId: newDevice.siteId,
        title: `New ${newDevice.vendor} ${newDevice.deviceType} Onboarded`,
        details: `Discovered via ${newDevice.discoveryMethod} at ${newDevice.ip} (${newDevice.firmware}).`,
        timestamp: new Date().toISOString(),
        status: 'Open',
      },
      ...prev,
    ]);
    appendAudit('AUTHORIZED_DISCOVERY_ONBOARD', `${newDevice.name} (${newDevice.ip})`);
    setDiscoveryModalOpen(false);
    setSelectedDeviceId(newDevice.id);
  };

  const handleRemediateDevice = (deviceId: string, action: 'harden_config' | 'patch_firmware') => {
    if (!canMutate) return;
    setDevices((prev) =>
      prev.map((d) => {
        if (d.id !== deviceId) return d;
        const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 19);
        if (action === 'harden_config') {
          return {
            ...d,
            security: {
              ...d.security,
              httpsEnabled: true,
              tlsVersion: 'TLS 1.3',
              certificateStatus: 'Valid CA',
              certificateExpiry: '2027-12-01',
              rtspExposure: 'Encrypted (RTSPS)',
              p2pEnabled: false,
              cloudServicesEnabled: false,
              upnpEnabled: false,
              onvifAuthMode: 'WS-UsernameToken (Digest)',
              passwordPolicyCompliant: true,
              internetExposed: false,
              sshTelnetOpen: false,
            },
            logs: [
              {
                id: `L-${Date.now()}`,
                timestamp: nowStr,
                category: 'Config',
                message: 'Applied enterprise hardening baseline (HTTPS/TLS 1.3, UPnP/P2P disabled, RTSPS enforced)',
                actor: activeRole,
              },
              ...d.logs,
            ],
          };
        }
        return {
          ...d,
          firmware: d.latestFirmware,
          buildDate: '2026-10-15',
          security: {
            ...d.security,
            firmwareAgeDays: 18,
          },
          logs: [
            {
              id: `L-${Date.now()}`,
              timestamp: nowStr,
              category: 'Firmware',
              message: `Firmware updated to ${d.latestFirmware}`,
              actor: activeRole,
            },
            ...d.logs,
          ],
        };
      })
    );
    appendAudit(
      action === 'harden_config' ? 'APPLY_SECURITY_HARDENING' : 'APPLY_FIRMWARE_PATCH',
      deviceId
    );
  };

  const handleUpdateAlertStatus = (alertId: string, status: 'Acknowledged' | 'Resolved') => {
    if (!canMutate) return;
    setAlerts((prev) => prev.map((a) => (a.id === alertId ? { ...a, status } : a)));
    appendAudit(`ALERT_${status.toUpperCase()}`, alertId);
  };

  const handleExportBackup = () => {
    const payload = JSON.stringify({ exportedAt: new Date().toISOString(), devices, alerts }, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cctv-guardian-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    appendAudit('SYSTEM_BACKUP_EXPORT', 'Full JSON Snapshot');
  };

  const handleRestoreBackup = (jsonStr: string) => {
    const parsed = JSON.parse(jsonStr);
    if (Array.isArray(parsed.devices)) setDevices(parsed.devices);
    if (Array.isArray(parsed.alerts)) setAlerts(parsed.alerts);
    appendAudit('SYSTEM_BACKUP_RESTORE', 'JSON Snapshot Restored');
  };

  const selectedDevice = devices.find((d) => d.id === selectedDeviceId) || null;
  const openAlertsCount = alerts.filter((a) => a.status === 'Open').length;
  const criticalVulnsCount = scopedDevices
    .flatMap((d) => correlationsByDevice[d.id] || [])
    .filter(
      (m) =>
        (m.matchStatus === 'Confirmed Match' || m.matchStatus === 'Unsupported Device') &&
        m.vulnerability.severity === 'Critical'
    ).length;

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        openAlertsCount={openAlertsCount}
        criticalVulnsCount={criticalVulnsCount}
        lang={lang}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopBar
          activeSection={activeSection}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sites={initialSites}
          selectedSiteId={selectedSiteId}
          onSelectSite={setSelectedSiteId}
          alerts={alerts}
          onNavigate={setActiveSection}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          lang={lang}
          onToggleLang={() => setLang((l) => (l === 'en' ? 'ar' : 'en'))}
          activeRole={activeRole}
          onChangeRole={setActiveRole}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />

        <main className="flex-1 p-4 lg:p-6 max-w-[1600px] w-full mx-auto">
          {activeSection === 'dashboard' && (
            <DashboardView
              devices={scopedDevices}
              sites={initialSites}
              selectedSiteId={selectedSiteId}
              correlationsByDevice={correlationsByDevice}
              riskByDevice={riskByDevice}
              complianceScore={complianceScore}
              lang={lang}
              onSelectDevice={(d) => setSelectedDeviceId(d.id)}
              onNavigate={setActiveSection}
              onOpenDiscovery={() => setDiscoveryModalOpen(true)}
              canMutate={canMutate}
            />
          )}

          {(activeSection === 'assets' ||
            activeSection === 'cameras' ||
            activeSection === 'dvr' ||
            activeSection === 'nvr') && (
            <AssetsView
              devices={scopedDevices}
              sites={initialSites}
              filterMode={
                activeSection === 'cameras'
                  ? 'Camera'
                  : activeSection === 'dvr'
                  ? 'DVR'
                  : activeSection === 'nvr'
                  ? 'NVR'
                  : 'ALL'
              }
              correlationsByDevice={correlationsByDevice}
              riskByDevice={riskByDevice}
              onSelectDevice={(d) => setSelectedDeviceId(d.id)}
              onOpenDiscovery={() => setDiscoveryModalOpen(true)}
              canMutate={canMutate}
            />
          )}

          {activeSection === 'topology' && (
            <TopologyView
              devices={scopedDevices}
              riskByDevice={riskByDevice}
              onSelectDevice={(d) => setSelectedDeviceId(d.id)}
            />
          )}

          {activeSection === 'vulnerabilities' && (
            <VulnerabilitiesView
              devices={scopedDevices}
              correlationsByDevice={correlationsByDevice}
              onSelectDevice={(d) => setSelectedDeviceId(d.id)}
            />
          )}

          {activeSection === 'compliance' && (
            <ComplianceView
              devices={scopedDevices}
              correlationsByDevice={correlationsByDevice}
              onSelectDevice={(d) => setSelectedDeviceId(d.id)}
            />
          )}

          {activeSection === 'reports' && (
            <ReportsView
              devices={scopedDevices}
              sites={initialSites}
              correlationsByDevice={correlationsByDevice}
              riskByDevice={riskByDevice}
              complianceScore={complianceScore}
            />
          )}

          {activeSection === 'alerts' && (
            <AlertsView
              alerts={alerts}
              devices={devices}
              canMutate={canMutate}
              onUpdateAlertStatus={handleUpdateAlertStatus}
              onSelectDevice={(d) => setSelectedDeviceId(d.id)}
            />
          )}

          {activeSection === 'settings' && (
            <SettingsView
              users={initialUsers}
              auditLogs={auditLogs}
              sessions={sessions}
              activeRole={activeRole}
              onRevokeSession={(id) => {
                setSessions((prev) => prev.filter((s) => s.id !== id));
                appendAudit('SESSION_REVOKED', id);
              }}
              onExportBackup={handleExportBackup}
              onRestoreBackup={handleRestoreBackup}
            />
          )}

          {activeSection === 'blueprint' && <BlueprintView />}
        </main>
      </div>

      {selectedDevice && (
        <DeviceDetailsModal
          device={selectedDevice}
          site={initialSites.find((s) => s.id === selectedDevice.siteId)}
          matches={correlationsByDevice[selectedDevice.id] || []}
          risk={riskByDevice[selectedDevice.id]}
          canMutate={canMutate}
          onClose={() => setSelectedDeviceId(null)}
          onRemediate={handleRemediateDevice}
        />
      )}

      {discoveryModalOpen && (
        <DiscoveryModal
          sites={initialSites}
          onClose={() => setDiscoveryModalOpen(false)}
          onDiscoverComplete={handleDiscoverComplete}
        />
      )}
    </div>
  );
}
