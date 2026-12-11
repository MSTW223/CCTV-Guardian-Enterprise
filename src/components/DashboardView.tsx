import React from 'react';
import { ArrowUpRight, Radar, ShieldAlert } from 'lucide-react';
import {
  CorrelationMatch,
  Language,
  NavSection,
  RiskBreakdown,
  Site,
  SurveillanceDevice,
} from '../types/cctv';
import { translations } from '../i18n/translations';
import { riskTrendHistory } from '../data/seedData';

interface DashboardViewProps {
  devices: SurveillanceDevice[];
  sites: Site[];
  selectedSiteId: string;
  correlationsByDevice: Record<string, CorrelationMatch[]>;
  riskByDevice: Record<string, RiskBreakdown>;
  complianceScore: number;
  lang: Language;
  onSelectDevice: (device: SurveillanceDevice) => void;
  onNavigate: (section: NavSection) => void;
  onOpenDiscovery: () => void;
  canMutate: boolean;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  devices,
  sites,
  selectedSiteId,
  correlationsByDevice,
  riskByDevice,
  complianceScore,
  lang,
  onSelectDevice,
  onNavigate,
  onOpenDiscovery,
  canMutate,
}) => {
  const t = translations[lang];

  // Fleet scale summary (10,000+ enterprise support)
  const scopedSites = selectedSiteId === 'ALL' ? sites : sites.filter((s) => s.id === selectedSiteId);
  const enterpriseScaleTotal = scopedSites.reduce((sum, s) => sum + s.totalDevicesCount, 0);

  const camerasCount = devices.filter((d) => d.deviceType === 'Camera').length;
  const dvrCount = devices.filter((d) => d.deviceType === 'DVR').length;
  const nvrCount = devices.filter((d) => d.deviceType === 'NVR' || d.deviceType === 'VMS').length;

  const allMatches = devices.flatMap((d) => correlationsByDevice[d.id] || []);
  const activeVulns = allMatches.filter(
    (m) => m.matchStatus === 'Confirmed Match' || m.matchStatus === 'Potential Match' || m.matchStatus === 'Unsupported Device'
  );

  const criticalCount = activeVulns.filter((m) => m.vulnerability.severity === 'Critical').length;
  const highCount = activeVulns.filter((m) => m.vulnerability.severity === 'High').length;
  const mediumCount = activeVulns.filter((m) => m.vulnerability.severity === 'Medium').length;
  const lowCount = activeVulns.filter((m) => m.vulnerability.severity === 'Low').length;

  // Vendor Distribution
  const vendorCounts = devices.reduce<Record<string, number>>((acc, d) => {
    acc[d.vendor] = (acc[d.vendor] || 0) + 1;
    return acc;
  }, {});
  const vendorEntries = Object.entries(vendorCounts).sort((a, b) => b[1] - a[1]);
  const vendorColors = ['#0284c7', '#0ea5e9', '#14b8a6', '#f59e0b', '#6366f1', '#64748b'];

  // Firmware Status
  const upToDateCount = devices.filter((d) => d.firmware === d.latestFirmware && !d.unsupportedHardware).length;
  const outdatedCount = devices.filter((d) => d.firmware !== d.latestFirmware && !d.unsupportedHardware).length;
  const unsupportedCount = devices.filter((d) => d.unsupportedHardware).length;

  // Security Posture average (100 - avg risk score)
  const avgRisk =
    devices.length > 0
      ? Math.round(devices.reduce((sum, d) => sum + (riskByDevice[d.id]?.totalScore || 0), 0) / devices.length)
      : 0;
  const securityPosture = Math.max(0, 100 - avgRisk);

  // Risk Trend SVG path
  const trendMin = 35;
  const trendMax = 75;
  const svgW = 360;
  const svgH = 120;
  const points = riskTrendHistory.map((pt, i) => {
    const x = (i / (riskTrendHistory.length - 1)) * (svgW - 24) + 12;
    const y = svgH - 16 - ((pt.score - trendMin) / (trendMax - trendMin)) * (svgH - 32);
    return { ...pt, x, y };
  });
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${svgH - 16} L ${points[0].x} ${svgH - 16} Z`;

  // Top Risk Devices
  const topRiskDevices = [...devices]
    .sort((a, b) => (riskByDevice[b.id]?.totalScore || 0) - (riskByDevice[a.id]?.totalScore || 0))
    .slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100 text-balance">
            {t.dashboard}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            {scopedSites.length} Sites · {enterpriseScaleTotal.toLocaleString()} Licensed Devices · {devices.length} Active Deep-Audited Nodes
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('topology')}
            className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
          >
            {t.topology}
          </button>
          <button
            type="button"
            disabled={!canMutate}
            onClick={onOpenDiscovery}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-sky-600 hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed text-white flex items-center gap-2 transition-colors whitespace-nowrap"
          >
            <Radar className="w-3.5 h-3.5" />
            <span>{t.runDiscovery}</span>
          </button>
        </div>
      </div>

      {/* KPI Grid (8 core metrics requested) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-8 gap-3">
        {[
          { label: t.totalDevices, value: enterpriseScaleTotal.toLocaleString(), sub: `${devices.length} inspected`, tone: 'text-slate-900 dark:text-slate-100' },
          { label: t.totalCameras, value: camerasCount.toString(), sub: 'ONVIF / IP', tone: 'text-slate-900 dark:text-slate-100' },
          { label: t.totalDvr, value: dvrCount.toString(), sub: 'XVR / Analog', tone: 'text-slate-900 dark:text-slate-100' },
          { label: t.totalNvr, value: nvrCount.toString(), sub: 'NVR & VMS', tone: 'text-slate-900 dark:text-slate-100' },
          { label: t.criticalVulns, value: criticalCount.toString(), sub: 'CVSS 9.0+', tone: 'text-rose-600 dark:text-rose-400' },
          { label: t.highVulns, value: highCount.toString(), sub: 'CVSS 7.0–8.9', tone: 'text-amber-600 dark:text-amber-400' },
          { label: t.mediumVulns, value: mediumCount.toString(), sub: 'CVSS 4.0–6.9', tone: 'text-sky-600 dark:text-sky-400' },
          { label: t.lowVulns, value: lowCount.toString(), sub: 'CVSS 0.1–3.9', tone: 'text-emerald-600 dark:text-emerald-400' },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4"
          >
            <div className="text-xs text-slate-500 dark:text-slate-400 truncate">{kpi.label}</div>
            <div className={`text-2xl font-semibold tabular-nums mt-1.5 ${kpi.tone}`}>{kpi.value}</div>
            <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 tabular-nums">{kpi.sub}</div>
          </div>
        ))}
      </div>

      {/* Charts Row 1: Vendor Distribution, Firmware Status, Risk Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 1. Distribution By Vendor */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{t.vendorDistribution}</h2>
            <span className="text-xs text-slate-400 tabular-nums">{devices.length} nodes</span>
          </div>
          <div className="space-y-3">
            {vendorEntries.map(([vendor, count], idx) => {
              const pct = devices.length > 0 ? Math.round((count / devices.length) * 100) : 0;
              return (
                <div key={vendor} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-300">{vendor}</span>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{ width: `${pct}%`, backgroundColor: vendorColors[idx % vendorColors.length] }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 2. Firmware Status */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{t.firmwareStatus}</h2>
              <span className="text-xs text-slate-400">Version Audit</span>
            </div>

            <div className="h-4 w-full rounded-lg bg-slate-100 dark:bg-slate-800 overflow-hidden flex my-4">
              {devices.length > 0 && (
                <>
                  <div
                    className="bg-emerald-500 h-full"
                    style={{ width: `${(upToDateCount / devices.length) * 100}%` }}
                    title={`Patched: ${upToDateCount}`}
                  />
                  <div
                    className="bg-amber-500 h-full"
                    style={{ width: `${(outdatedCount / devices.length) * 100}%` }}
                    title={`Outdated: ${outdatedCount}`}
                  />
                  <div
                    className="bg-rose-500 h-full"
                    style={{ width: `${(unsupportedCount / devices.length) * 100}%` }}
                    title={`Unsupported: ${unsupportedCount}`}
                  />
                </>
              )}
            </div>

            <div className="space-y-2.5 mt-5">
              <div className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 dark:border-slate-800/80">
                <span className="text-slate-600 dark:text-slate-300">Patched / Current</span>
                <span className="font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                  {upToDateCount} devices
                </span>
              </div>
              <div className="flex items-center justify-between text-xs py-1.5 border-b border-slate-100 dark:border-slate-800/80">
                <span className="text-slate-600 dark:text-slate-300">Outdated Firmware</span>
                <span className="font-mono tabular-nums font-semibold text-amber-600 dark:text-amber-400">
                  {outdatedCount} devices
                </span>
              </div>
              <div className="flex items-center justify-between text-xs py-1.5">
                <span className="text-slate-600 dark:text-slate-300">End-of-Support / Unsupported</span>
                <span className="font-mono tabular-nums font-semibold text-rose-600 dark:text-rose-400">
                  {unsupportedCount} devices
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('vulnerabilities')}
            className="mt-4 text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline flex items-center gap-1"
          >
            <span>Inspect CVE Correlations</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* 3. Risk Score Trend */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{t.riskTrend}</h2>
            <span className="text-xs font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
              -23 pts (30d)
            </span>
          </div>
          <div className="w-full overflow-hidden">
            <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-36">
              <defs>
                <linearGradient id="riskAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0284c7" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#0284c7" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path d={areaPath} fill="url(#riskAreaGrad)" />
              <path d={linePath} fill="none" stroke="#0284c7" strokeWidth="2.2" />
              {points.map((pt) => (
                <g key={pt.day}>
                  <circle cx={pt.x} cy={pt.y} r="3.5" className="fill-sky-600 dark:fill-sky-400" />
                  <text
                    x={pt.x}
                    y={svgH - 2}
                    textAnchor="middle"
                    className="fill-slate-400 text-[9px] font-mono"
                  >
                    {pt.day}
                  </text>
                </g>
              ))}
            </svg>
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
            <span>Current Fleet Mean Risk</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
              {avgRisk} / 100
            </span>
          </div>
        </div>
      </div>

      {/* Charts Row 2: Security Posture + Compliance Score + High Risk Devices Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 4 & 5: Security Posture & Compliance Score */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{t.securityPosture}</h2>
              <span className="text-lg font-mono tabular-nums font-semibold text-sky-600 dark:text-sky-400">
                {securityPosture}%
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-sky-600 dark:bg-sky-400 rounded-full transition-all duration-300"
                style={{ width: `${securityPosture}%` }}
              />
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              Derived from HTTPS/TLS enforcement, RTSP auth, UPnP/P2P isolation, and patch age.
            </p>
          </div>

          <div className="pt-5 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{t.complianceScore}</h2>
              <span className="text-lg font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                {complianceScore}%
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full bg-emerald-600 dark:bg-emerald-500 rounded-full transition-all duration-300"
                style={{ width: `${complianceScore}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mt-3">
              <span>ISO 27001 · NIST CSF · IEC 62443 · CIS</span>
              <button
                type="button"
                onClick={() => onNavigate('compliance')}
                className="text-sky-600 dark:text-sky-400 font-medium hover:underline"
              >
                Details
              </button>
            </div>
          </div>
        </div>

        {/* Highest Risk Surveillance Devices */}
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 overflow-hidden">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-rose-600 dark:text-rose-400" />
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Priority Remediation Queue
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('assets')}
              className="text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline"
            >
              All Assets
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-2.5 pe-3 font-medium">Device</th>
                  <th className="py-2.5 px-3 font-medium">Vendor / Model</th>
                  <th className="py-2.5 px-3 font-medium">IP Address</th>
                  <th className="py-2.5 px-3 font-medium">Posture Gaps</th>
                  <th className="py-2.5 ps-3 font-medium text-end">Risk Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-xs">
                {topRiskDevices.map((device) => {
                  const risk = riskByDevice[device.id];
                  const gaps: string[] = [];
                  if (!device.security.httpsEnabled) gaps.push('No HTTPS');
                  if (device.security.upnpEnabled) gaps.push('UPnP');
                  if (device.security.p2pEnabled) gaps.push('P2P');
                  if (device.security.rtspExposure === 'Unauthenticated / Exposed') gaps.push('Open RTSP');

                  return (
                    <tr
                      key={device.id}
                      onClick={() => onSelectDevice(device)}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
                    >
                      <td className="py-2.5 pe-3">
                        <div className="font-medium text-slate-900 dark:text-slate-100">{device.name}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{device.id} · {device.deviceType}</div>
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 dark:text-slate-300">
                        <div>{device.vendor} {device.model}</div>
                        <div className="text-[11px] text-slate-400 font-mono">{device.firmware}</div>
                      </td>
                      <td className="py-2.5 px-3 font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        {device.ip}
                      </td>
                      <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400">
                        {gaps.length > 0 ? gaps.join(' · ') : 'Baseline Hardened'}
                      </td>
                      <td className="py-2.5 ps-3 text-end font-mono tabular-nums font-semibold">
                        <span
                          className={
                            risk.severity === 'Critical'
                              ? 'text-rose-600 dark:text-rose-400'
                              : risk.severity === 'High'
                              ? 'text-amber-600 dark:text-amber-400'
                              : risk.severity === 'Medium'
                              ? 'text-sky-600 dark:text-sky-400'
                              : 'text-emerald-600 dark:text-emerald-400'
                          }
                        >
                          {risk.totalScore} / 100 ({risk.severity})
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
