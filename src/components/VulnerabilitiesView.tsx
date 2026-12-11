import React, { useState } from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';
import {
  CorrelationMatch,
  CorrelationMatchStatus,
  SurveillanceDevice,
} from '../types/cctv';
import { vulnerabilityDatabase } from '../data/seedData';

interface VulnerabilitiesViewProps {
  devices: SurveillanceDevice[];
  correlationsByDevice: Record<string, CorrelationMatch[]>;
  onSelectDevice: (device: SurveillanceDevice) => void;
}

export const VulnerabilitiesView: React.FC<VulnerabilitiesViewProps> = ({
  devices,
  correlationsByDevice,
  onSelectDevice,
}) => {
  const [activeView, setActiveView] = useState<'correlations' | 'database' | 'simulator'>('correlations');
  const [matchFilter, setMatchFilter] = useState<CorrelationMatchStatus | 'ALL'>('ALL');
  const [lastFeedSync, setLastFeedSync] = useState('2026-12-11 10:12:04 UTC');

  // Interactive Risk Scoring Simulator state
  const [simCvss, setSimCvss] = useState(9.8);
  const [simFwAge, setSimFwAge] = useState(1100);
  const [simNoHttps, setSimNoHttps] = useState(true);
  const [simExposedRtsp, setSimExposedRtsp] = useState(true);
  const [simUpnp, setSimUpnp] = useState(true);
  const [simInternet, setSimInternet] = useState(false);

  const simScore = Math.min(
    100,
    Math.min(35, Math.round((simCvss / 10) * 35)) +
      Math.min(20, Math.round((Math.min(simFwAge, 1800) / 1800) * 20)) +
      Math.min(25, (simNoHttps ? 6 : 0) + (simExposedRtsp ? 6 : 0) + 4) +
      Math.min(10, (simInternet ? 5 : 0) + (simUpnp ? 3 : 0)) +
      8
  );
  const simSeverity =
    simScore >= 80 ? 'Critical' : simScore >= 60 ? 'High' : simScore >= 35 ? 'Medium' : simScore >= 15 ? 'Low' : 'Informational';

  const deviceMap = Object.fromEntries(devices.map((d) => [d.id, d]));
  const allCorrelations = devices.flatMap((d) => correlationsByDevice[d.id] || []);
  const filteredCorrelations = allCorrelations.filter((c) =>
    matchFilter === 'ALL' ? true : c.matchStatus === matchFilter
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
            Vulnerability Intelligence &amp; Correlation Engine
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
            Sources: NVD · MITRE · CISA KEV · Vendor Advisories · Last Sync: {lastFeedSync}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setLastFeedSync(new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC')}
          className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5 whitespace-nowrap shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Sync Official Feeds</span>
        </button>
      </div>

      {/* Mode Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg w-fit">
        {[
          { id: 'correlations', label: `Correlation Matrix (${allCorrelations.length})` },
          { id: 'database', label: `CVE Intelligence DB (${vulnerabilityDatabase.length})` },
          { id: 'simulator', label: 'Risk Scoring Engine' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveView(tab.id as 'correlations' | 'database' | 'simulator')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              activeView === tab.id
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeView === 'correlations' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['ALL', 'Confirmed Match', 'Potential Match', 'Patched', 'Unsupported Device'] as const).map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setMatchFilter(st)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                    matchFilter === st
                      ? 'bg-sky-600/10 border-sky-600/40 text-sky-700 dark:text-sky-300'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {st === 'ALL' ? 'All Correlation States' : st}
                </button>
              )
            )}
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 bg-slate-50/70 dark:bg-slate-950/40">
                    <th className="py-3 px-4 font-medium">Asset</th>
                    <th className="py-3 px-3 font-medium">Vendor / Firmware / Build</th>
                    <th className="py-3 px-3 font-medium">CVE &amp; CVSS</th>
                    <th className="py-3 px-3 font-medium">Match Status</th>
                    <th className="py-3 px-4 font-medium">Recommended Mitigation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredCorrelations.map((corr) => {
                    const dev = deviceMap[corr.deviceId];
                    if (!dev) return null;
                    return (
                      <tr
                        key={corr.id}
                        onClick={() => onSelectDevice(dev)}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer"
                      >
                        <td className="py-3 px-4">
                          <div className="font-medium text-slate-900 dark:text-slate-100">{dev.name}</div>
                          <div className="text-[11px] font-mono text-slate-400">{dev.ip}</div>
                        </td>
                        <td className="py-3 px-3 font-mono">
                          <div>{dev.vendor} {dev.model}</div>
                          <div className="text-[11px] text-slate-400">
                            FW: {dev.firmware} · Build {dev.buildDate}
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                            {corr.cve}
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                            CVSS {corr.vulnerability.cvss.toFixed(1)} · {corr.vulnerability.severity}
                            {corr.vulnerability.cisaKevListed ? ' · CISA KEV' : ''}
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`font-semibold ${
                              corr.matchStatus === 'Patched'
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : corr.matchStatus === 'Potential Match'
                                ? 'text-amber-600 dark:text-amber-400'
                                : 'text-rose-600 dark:text-rose-400'
                            }`}
                          >
                            {corr.matchStatus}
                          </span>
                          <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                            {corr.confidencePercent}% confidence
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-400 max-w-md">
                          {corr.vulnerability.recommendedMitigation}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeView === 'database' && (
        <div className="space-y-3">
          {vulnerabilityDatabase.map((v) => (
            <div
              key={v.cve}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <ShieldAlert
                    className={`w-4 h-4 ${
                      v.severity === 'Critical' ? 'text-rose-600 dark:text-rose-400' : 'text-amber-600 dark:text-amber-400'
                    }`}
                  />
                  <span className="font-mono font-semibold text-sm text-slate-900 dark:text-slate-100">
                    {v.cve}
                  </span>
                  <span className="text-xs text-slate-500">· {v.title}</span>
                </div>
                <div className="text-xs font-mono tabular-nums text-slate-500">
                  CVSS {v.cvss.toFixed(1)} · {v.severity} · Published {v.publishedDate}
                </div>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{v.description}</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-2 text-xs border-t border-slate-100 dark:border-slate-800">
                <div>
                  <span className="text-slate-400">Affected Versions: </span>
                  <span className="font-mono text-slate-700 dark:text-slate-300">
                    {v.affectedFirmwarePrefixes.join(', ')}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400">Fixed Version: </span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400">{v.fixedVersion}</span>
                </div>
                <div>
                  <span className="text-slate-400">Intel Sources: </span>
                  <span className="text-slate-700 dark:text-slate-300">{v.sources.join(' · ')}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeView === 'simulator' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Risk Scoring Engine Parameters (0–100 Model)
            </h2>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-300">Max Matched CVSS v3.1</span>
                <span className="font-mono tabular-nums">{simCvss.toFixed(1)}</span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                step="0.1"
                value={simCvss}
                onChange={(e) => setSimCvss(parseFloat(e.target.value))}
                className="w-full"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-600 dark:text-slate-300">Firmware Age (Days)</span>
                <span className="font-mono tabular-nums">{simFwAge} days</span>
              </div>
              <input
                type="range"
                min="0"
                max="1800"
                step="30"
                value={simFwAge}
                onChange={(e) => setSimFwAge(parseInt(e.target.value, 10))}
                className="w-full"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs pt-2">
              {[
                { label: 'Plain HTTP (No HTTPS)', checked: simNoHttps, set: setSimNoHttps },
                { label: 'Unauthenticated RTSP', checked: simExposedRtsp, set: setSimExposedRtsp },
                { label: 'UPnP Enabled', checked: simUpnp, set: setSimUpnp },
                { label: 'Direct Internet Exposure', checked: simInternet, set: setSimInternet },
              ].map((opt) => (
                <label key={opt.label} className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={opt.checked}
                    onChange={(e) => opt.set(e.target.checked)}
                    className="rounded border-slate-300"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-center items-center text-center">
            <div className="text-xs text-slate-500 dark:text-slate-400">Calculated Risk Score</div>
            <div
              className={`text-5xl font-mono tabular-nums font-bold mt-2 ${
                simSeverity === 'Critical'
                  ? 'text-rose-600 dark:text-rose-400'
                  : simSeverity === 'High'
                  ? 'text-amber-600 dark:text-amber-400'
                  : simSeverity === 'Medium'
                  ? 'text-sky-600 dark:text-sky-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {simScore}
            </div>
            <div className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1">
              Classification: {simSeverity}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-3 max-w-xs">
              Formula weights: CVSS (35%), Security Configuration (25%), Firmware Age (20%), Device Exposure (10%), Missing Updates (10%).
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
