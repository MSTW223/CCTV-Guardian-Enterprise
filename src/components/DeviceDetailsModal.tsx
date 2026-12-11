import React, { useState } from 'react';
import { CheckCircle2, ShieldAlert, Wrench, X } from 'lucide-react';
import {
  CorrelationMatch,
  RiskBreakdown,
  Site,
  SurveillanceDevice,
} from '../types/cctv';
import { complianceControls } from '../data/seedData';

interface DeviceDetailsModalProps {
  device: SurveillanceDevice;
  site?: Site;
  matches: CorrelationMatch[];
  risk: RiskBreakdown;
  canMutate: boolean;
  onClose: () => void;
  onRemediate: (deviceId: string, action: 'harden_config' | 'patch_firmware') => void;
}

type DetailTab =
  | 'Overview'
  | 'Security'
  | 'Vulnerabilities'
  | 'Network'
  | 'Services'
  | 'Performance'
  | 'Compliance'
  | 'Logs'
  | 'Evidence';

const TABS: DetailTab[] = [
  'Overview',
  'Security',
  'Vulnerabilities',
  'Network',
  'Services',
  'Performance',
  'Compliance',
  'Logs',
  'Evidence',
];

export const DeviceDetailsModal: React.FC<DeviceDetailsModalProps> = ({
  device,
  site,
  matches,
  risk,
  canMutate,
  onClose,
  onRemediate,
}) => {
  const [activeTab, setActiveTab] = useState<DetailTab>('Overview');

  const evaluateControl = (checkKey: string) => {
    switch (checkKey) {
      case 'https_tls':
        return device.security.httpsEnabled && (device.security.tlsVersion === 'TLS 1.2' || device.security.tlsVersion === 'TLS 1.3');
      case 'upnp_disabled':
        return !device.security.upnpEnabled;
      case 'password_policy':
        return device.security.passwordPolicyCompliant;
      case 'no_critical_cve':
        return !matches.some((m) => m.matchStatus === 'Confirmed Match' && m.vulnerability.severity === 'Critical');
      case 'rtsp_auth':
        return device.security.rtspExposure !== 'Unauthenticated / Exposed';
      case 'p2p_disabled':
        return !device.security.p2pEnabled && !device.security.cloudServicesEnabled;
      case 'firmware_currency':
        return !device.unsupportedHardware && device.firmware === device.latestFirmware;
      case 'onvif_auth':
        return device.security.onvifAuthMode !== 'Anonymous Allowed';
      default:
        return false;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/75 backdrop-blur-xs">
      <div className="w-full max-w-5xl max-h-[92vh] flex flex-col bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{device.name}</h2>
              <span className="text-xs font-mono text-slate-400">
                {device.id} · {device.deviceType}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
              {device.vendor} {device.model} · {device.ip} · {device.mac} · {site?.name || device.siteId}
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {canMutate && (
              <>
                <button
                  type="button"
                  onClick={() => onRemediate(device.id, 'harden_config')}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Harden Config</span>
                </button>
                {!device.unsupportedHardware && device.firmware !== device.latestFirmware && (
                  <button
                    type="button"
                    onClick={() => onRemediate(device.id, 'patch_firmware')}
                    className="px-3 py-1.5 text-xs font-medium rounded-lg bg-sky-600 hover:bg-sky-700 text-white whitespace-nowrap"
                  >
                    Apply Firmware Patch
                  </button>
                )}
              </>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close details"
              className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 9-Tab Bar */}
        <div className="px-6 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1 overflow-x-auto shrink-0 bg-slate-50/70 dark:bg-slate-950/30">
          {TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`px-3.5 py-3 text-xs font-medium border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeTab === tab
                  ? 'border-sky-600 text-sky-600 dark:border-sky-400 dark:text-sky-400'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'Overview' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Device Health & Status */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Device Health &amp; Status
                </h3>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-slate-600 dark:text-slate-300">Operational Status</span>
                  <span
                    className={`text-sm font-semibold ${
                      device.status === 'Online'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : device.status === 'Degraded'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {device.status}
                  </span>
                </div>
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-slate-500">Uptime</span>
                  <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                    {device.performance.uptimeHours.toLocaleString()} hrs
                  </span>
                </div>
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-slate-500">Discovery Protocol</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">{device.discoveryMethod}</span>
                </div>
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-slate-500">Last Seen</span>
                  <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                    {device.lastSeen.replace('T', ' ').slice(0, 19)}
                  </span>
                </div>
              </div>

              {/* Risk Score Breakdown */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">Risk Score (0–100)</h3>
                  <span
                    className={`text-base font-mono tabular-nums font-semibold ${
                      risk.severity === 'Critical'
                        ? 'text-rose-600 dark:text-rose-400'
                        : risk.severity === 'High'
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-emerald-600 dark:text-emerald-400'
                    }`}
                  >
                    {risk.totalScore} · {risk.severity}
                  </span>
                </div>
                {[
                  { label: 'CVSS Impact (max 35)', val: risk.cvssComponent, max: 35 },
                  { label: 'Security Config (max 25)', val: risk.securityConfigComponent, max: 25 },
                  { label: 'Firmware Age (max 20)', val: risk.firmwareAgeComponent, max: 20 },
                  { label: 'Device Exposure (max 10)', val: risk.exposureComponent, max: 10 },
                  { label: 'Missing Updates (max 10)', val: risk.missingUpdatesComponent, max: 10 },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between text-xs">
                    <span className="text-slate-500 dark:text-slate-400">{item.label}</span>
                    <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200">
                      {item.val} / {item.max}
                    </span>
                  </div>
                ))}
              </div>

              {/* Firmware & Site Info */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2.5">
                <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Firmware &amp; Site Information
                </h3>
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-slate-500">Installed Firmware</span>
                  <span className="font-mono text-slate-900 dark:text-slate-100">{device.firmware}</span>
                </div>
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-slate-500">Latest Official Release</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400">{device.latestFirmware}</span>
                </div>
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-slate-500">Serial Number</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">{device.serialNumber}</span>
                </div>
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-slate-500">Site / Building</span>
                  <span className="text-slate-800 dark:text-slate-200">
                    {site?.city} · {device.building}
                  </span>
                </div>
                <div className="flex items-baseline justify-between text-xs">
                  <span className="text-slate-500">Floor / Location</span>
                  <span className="text-slate-800 dark:text-slate-200">
                    {device.floor} · {device.location}
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Security' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { label: 'HTTPS', value: device.security.httpsEnabled ? 'Enabled' : 'Disabled (Plain HTTP)', ok: device.security.httpsEnabled },
                { label: 'TLS', value: device.security.tlsVersion, ok: device.security.tlsVersion === 'TLS 1.2' || device.security.tlsVersion === 'TLS 1.3' },
                { label: 'Certificates', value: `${device.security.certificateStatus} (${device.security.certificateExpiry})`, ok: device.security.certificateStatus === 'Valid CA' },
                { label: 'RTSP', value: device.security.rtspExposure, ok: device.security.rtspExposure !== 'Unauthenticated / Exposed' },
                { label: 'P2P', value: device.security.p2pEnabled ? 'Active (Risk)' : 'Disabled', ok: !device.security.p2pEnabled },
                { label: 'Cloud', value: device.security.cloudServicesEnabled ? 'Connected' : 'Isolated / Disabled', ok: !device.security.cloudServicesEnabled },
                { label: 'UPnP', value: device.security.upnpEnabled ? 'Enabled (Exposed)' : 'Disabled', ok: !device.security.upnpEnabled },
                { label: 'ONVIF', value: device.security.onvifAuthMode, ok: device.security.onvifAuthMode !== 'Anonymous Allowed' },
                { label: 'Password Policy', value: device.security.passwordPolicyCompliant ? 'Compliant' : 'Weak / Default Risk', ok: device.security.passwordPolicyCompliant },
                { label: 'Firmware Age', value: `${device.security.firmwareAgeDays} days`, ok: device.security.firmwareAgeDays < 365 },
                { label: 'Internet Exposure', value: device.security.internetExposed ? 'Direct Public Reachable' : 'VLAN Isolated', ok: !device.security.internetExposed },
                { label: 'SSH / Telnet', value: device.security.sshTelnetOpen ? 'Open Legacy Shell' : 'Closed', ok: !device.security.sshTelnetOpen },
              ].map((item) => (
                <div
                  key={item.label}
                  className="border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 flex flex-col justify-between"
                >
                  <div className="text-xs text-slate-500 dark:text-slate-400">{item.label}</div>
                  <div
                    className={`text-sm font-medium mt-1.5 ${
                      item.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {item.value}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'Vulnerabilities' && (
            <div className="space-y-3">
              {matches.length === 0 ? (
                <div className="py-10 text-center text-sm text-slate-500">
                  No known CVEs matched against this device profile.
                </div>
              ) : (
                matches.map((m) => (
                  <div
                    key={m.id}
                    className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <ShieldAlert
                          className={`w-4 h-4 ${
                            m.matchStatus === 'Patched'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        />
                        <span className="font-mono text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {m.cve}
                        </span>
                        <span className="text-xs text-slate-500">· CVSS {m.vulnerability.cvss.toFixed(1)}</span>
                        <span className="text-xs text-slate-500">· {m.vulnerability.severity}</span>
                        <span className="text-xs font-mono text-slate-400">· {m.vulnerability.publishedDate}</span>
                      </div>
                      <span
                        className={`text-xs font-semibold ${
                          m.matchStatus === 'Patched'
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : m.matchStatus === 'Potential Match'
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {m.matchStatus} ({m.confidencePercent}%)
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {m.vulnerability.description}
                    </p>
                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        Recommended Mitigation:{' '}
                      </span>
                      <span className="text-slate-600 dark:text-slate-400">
                        {m.vulnerability.recommendedMitigation}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'Network' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
              {[
                ['IPv4 Address', device.ip],
                ['MAC Address', device.mac],
                ['VLAN ID', `VLAN ${device.vlan}`],
                ['Default Gateway', device.gateway],
                ['Parent Uplink Node', device.parentNodeId || 'Core Perimeter'],
                ['Discovery Method', device.discoveryMethod],
              ].map(([k, v]) => (
                <div key={k} className="border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                  <div className="text-slate-500 dark:text-slate-400">{k}</div>
                  <div className="text-sm font-mono font-medium text-slate-900 dark:text-slate-100 mt-1">{v}</div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'Services' && (
            <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                    <th className="py-2.5 px-4 font-medium">Port</th>
                    <th className="py-2.5 px-3 font-medium">Protocol</th>
                    <th className="py-2.5 px-3 font-medium">Service</th>
                    <th className="py-2.5 px-3 font-medium">State</th>
                    <th className="py-2.5 px-3 font-medium">Transport</th>
                    <th className="py-2.5 px-4 font-medium">Banner</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {device.services.map((svc) => (
                    <tr key={`${svc.port}-${svc.protocol}`}>
                      <td className="py-2.5 px-4 font-mono tabular-nums">{svc.port}</td>
                      <td className="py-2.5 px-3 font-mono">{svc.protocol}</td>
                      <td className="py-2.5 px-3 font-medium text-slate-900 dark:text-slate-100">{svc.serviceName}</td>
                      <td className="py-2.5 px-3">{svc.state}</td>
                      <td className={`py-2.5 px-3 ${svc.encrypted ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                        {svc.encrypted ? 'Encrypted TLS' : 'Cleartext'}
                      </td>
                      <td className="py-2.5 px-4 font-mono text-slate-500">{svc.banner}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'Performance' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {[
                { label: 'CPU Utilization', value: `${device.performance.cpuPercent}%` },
                { label: 'Memory Usage', value: `${device.performance.memoryPercent}%` },
                { label: 'Stream Bitrate', value: `${device.performance.bitrateMbps} Mbps` },
                { label: 'Packet Loss', value: `${device.performance.packetLossPercent}%` },
                { label: 'Active RTSP/VMS Streams', value: `${device.performance.activeStreams}` },
                { label: 'Continuous Uptime', value: `${device.performance.uptimeHours} hrs` },
              ].map((m) => (
                <div key={m.label} className="border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                  <div className="text-xs text-slate-500 dark:text-slate-400">{m.label}</div>
                  <div className="text-xl font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100 mt-1">
                    {m.value}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'Compliance' && (
            <div className="space-y-2.5">
              {complianceControls.map((ctrl) => {
                const passed = evaluateControl(ctrl.checkKey);
                return (
                  <div
                    key={ctrl.id}
                    className="border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 flex items-center justify-between gap-4"
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {ctrl.framework} · {ctrl.controlCode} — {ctrl.title}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{ctrl.description}</div>
                    </div>
                    <span
                      className={`text-xs font-semibold whitespace-nowrap flex items-center gap-1 ${
                        passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {passed && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {passed ? 'Compliant' : 'Non-Compliant'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {activeTab === 'Logs' && (
            <div className="space-y-2">
              {device.logs.map((log) => (
                <div
                  key={log.id}
                  className="border border-slate-200 dark:border-slate-800 rounded-lg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-mono text-slate-400 me-2">{log.timestamp}</span>
                    <span className="font-medium text-slate-900 dark:text-slate-100">{log.message}</span>
                  </div>
                  <span className="font-mono text-slate-500 shrink-0">
                    {log.category} · {log.actor}
                  </span>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'Evidence' && (
            <div className="space-y-4 text-xs">
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-2">
                <div className="font-semibold text-slate-700 dark:text-slate-200">ONVIF WS-Discovery / DeviceInfo Fingerprint</div>
                <pre className="p-3 rounded-lg bg-slate-950 text-sky-300 font-mono overflow-x-auto">
                  {device.evidence.onvifXmlSnippet}
                </pre>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-1">
                  <div className="text-slate-500">TLS Certificate SHA-256 Fingerprint</div>
                  <div className="font-mono text-slate-900 dark:text-slate-100 break-all">
                    {device.security.certificateFingerprint}
                  </div>
                </div>
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-1">
                  <div className="text-slate-500">HTTP Header &amp; SNMP Descriptor</div>
                  <div className="font-mono text-slate-900 dark:text-slate-100">
                    {device.evidence.httpServerHeader}
                  </div>
                  <div className="font-mono text-slate-500">{device.evidence.snmpSysDescr}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
