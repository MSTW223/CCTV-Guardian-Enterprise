import React, { useState } from 'react';
import { Download, FileSpreadsheet, Printer } from 'lucide-react';
import {
  CorrelationMatch,
  RiskBreakdown,
  Site,
  SurveillanceDevice,
} from '../types/cctv';

interface ReportsViewProps {
  devices: SurveillanceDevice[];
  sites: Site[];
  correlationsByDevice: Record<string, CorrelationMatch[]>;
  riskByDevice: Record<string, RiskBreakdown>;
  complianceScore: number;
}

type ReportType =
  | 'Executive Report'
  | 'Technical Report'
  | 'Compliance Report'
  | 'Asset Report'
  | 'Vulnerability Report';

const REPORT_TYPES: ReportType[] = [
  'Executive Report',
  'Technical Report',
  'Compliance Report',
  'Asset Report',
  'Vulnerability Report',
];

export const ReportsView: React.FC<ReportsViewProps> = ({
  devices,
  sites,
  correlationsByDevice,
  riskByDevice,
  complianceScore,
}) => {
  const [selectedType, setSelectedType] = useState<ReportType>('Executive Report');
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const buildRows = () => {
    return devices.map((d) => {
      const risk = riskByDevice[d.id];
      const activeCves = (correlationsByDevice[d.id] || [])
        .filter((c) => c.matchStatus === 'Confirmed Match' || c.matchStatus === 'Unsupported Device')
        .map((c) => c.cve)
        .join('; ');
      return {
        DeviceID: d.id,
        Name: d.name,
        Type: d.deviceType,
        Vendor: d.vendor,
        Model: d.model,
        Firmware: d.firmware,
        IP: d.ip,
        MAC: d.mac,
        HTTPS: d.security.httpsEnabled ? 'Yes' : 'No',
        TLS: d.security.tlsVersion,
        UPnP: d.security.upnpEnabled ? 'Exposed' : 'Disabled',
        RiskScore: String(risk?.totalScore || 0),
        Severity: risk?.severity || 'Informational',
        MatchedCVEs: activeCves || 'None',
      };
    });
  };

  const handleExportCsv = () => {
    const rows = buildRows();
    const headers = Object.keys(rows[0] || {});
    const csv = [
      headers.join(','),
      ...rows.map((r) => headers.map((h) => `"${(r as Record<string, string>)[h]}"`).join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedType.toLowerCase().replace(/\s+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setExportStatus(`Exported ${selectedType} as CSV.`);
  };

  const handleExportExcel = () => {
    const rows = buildRows();
    const headers = Object.keys(rows[0] || {});
    const tableHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel">
      <head><meta charset="UTF-8" /></head>
      <body>
        <h2>CCTV Guardian Enterprise - ${selectedType}</h2>
        <table border="1">
          <tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr>
          ${rows
            .map((r) => `<tr>${headers.map((h) => `<td>${(r as Record<string, string>)[h]}</td>`).join('')}</tr>`)
            .join('')}
        </table>
      </body></html>
    `;
    const blob = new Blob([tableHtml], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedType.toLowerCase().replace(/\s+/g, '-')}.xls`;
    a.click();
    URL.revokeObjectURL(url);
    setExportStatus(`Exported ${selectedType} as Excel (.xls).`);
  };

  const handleExportPdf = () => {
    setExportStatus('Opening print-ready PDF report layout...');
    window.print();
  };

  const totalLicensed = sites.reduce((s, x) => s + x.totalDevicesCount, 0);
  const criticalDevices = devices.filter((d) => riskByDevice[d.id]?.severity === 'Critical').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
            Enterprise Reporting Center
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Generate Executive, Technical, Compliance, Asset, and Vulnerability reports in PDF, Excel, or CSV
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
          <button
            type="button"
            onClick={handleExportExcel}
            className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Excel</span>
          </button>
          <button
            type="button"
            onClick={handleExportPdf}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-sky-600 hover:bg-sky-700 text-white flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {exportStatus && (
        <div className="text-xs text-sky-600 dark:text-sky-400 font-medium no-print">
          {exportStatus}
        </div>
      )}

      {/* Report Type Selector */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg w-fit no-print">
        {REPORT_TYPES.map((rt) => (
          <button
            key={rt}
            type="button"
            onClick={() => setSelectedType(rt)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              selectedType === rt
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            {rt}
          </button>
        ))}
      </div>

      {/* Live Printable Report Preview */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-5 gap-3">
          <div>
            <div className="text-xs text-slate-400 font-mono">CCTV GUARDIAN ENTERPRISE · OFFICIAL AUDIT DOSSIER</div>
            <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mt-1">{selectedType}</h2>
          </div>
          <div className="text-xs text-slate-500 font-mono tabular-nums sm:text-end">
            <div>Generated: 2026-12-11 10:54 UTC</div>
            <div>Scope: {sites.length} Sites ({totalLicensed.toLocaleString()} Devices)</div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-3.5">
            <div className="text-xs text-slate-500">Audited Fleet</div>
            <div className="text-xl font-mono tabular-nums font-semibold mt-1">{devices.length} Nodes</div>
          </div>
          <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-3.5">
            <div className="text-xs text-slate-500">Critical Risk Endpoints</div>
            <div className="text-xl font-mono tabular-nums font-semibold text-rose-600 dark:text-rose-400 mt-1">
              {criticalDevices}
            </div>
          </div>
          <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-3.5">
            <div className="text-xs text-slate-500">Overall Compliance</div>
            <div className="text-xl font-mono tabular-nums font-semibold text-emerald-600 dark:text-emerald-400 mt-1">
              {complianceScore}%
            </div>
          </div>
          <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-3.5">
            <div className="text-xs text-slate-500">Standards Covered</div>
            <div className="text-xs font-medium mt-2">ISO 27001 · NIST · IEC 62443 · CIS</div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2.5 pe-3 font-medium">Device</th>
                <th className="py-2.5 px-3 font-medium">Vendor / Firmware</th>
                <th className="py-2.5 px-3 font-medium">IP Address</th>
                <th className="py-2.5 px-3 font-medium">TLS / HTTPS</th>
                <th className="py-2.5 px-3 font-medium">UPnP / P2P</th>
                <th className="py-2.5 ps-3 font-medium text-end">Risk Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {devices.map((d) => {
                const risk = riskByDevice[d.id];
                return (
                  <tr key={d.id}>
                    <td className="py-2.5 pe-3 font-medium text-slate-900 dark:text-slate-100">
                      {d.name} <span className="font-mono text-slate-400">({d.deviceType})</span>
                    </td>
                    <td className="py-2.5 px-3 font-mono">
                      {d.vendor} · {d.firmware}
                    </td>
                    <td className="py-2.5 px-3 font-mono tabular-nums">{d.ip}</td>
                    <td className="py-2.5 px-3">
                      {d.security.httpsEnabled ? d.security.tlsVersion : 'Plain HTTP'}
                    </td>
                    <td className="py-2.5 px-3">
                      {d.security.upnpEnabled || d.security.p2pEnabled ? 'Exposed' : 'Isolated'}
                    </td>
                    <td className="py-2.5 ps-3 text-end font-mono tabular-nums font-semibold">
                      {risk?.totalScore}/100 ({risk?.severity})
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
