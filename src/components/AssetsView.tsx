import React, { useState } from 'react';
import { Download, Radar, X } from 'lucide-react';
import {
  CorrelationMatch,
  DeviceType,
  DiscoveryMethod,
  RiskBreakdown,
  Site,
  SurveillanceDevice,
} from '../types/cctv';

interface AssetsViewProps {
  devices: SurveillanceDevice[];
  sites: Site[];
  filterMode: 'ALL' | 'Camera' | 'DVR' | 'NVR';
  correlationsByDevice: Record<string, CorrelationMatch[]>;
  riskByDevice: Record<string, RiskBreakdown>;
  onSelectDevice: (device: SurveillanceDevice) => void;
  onOpenDiscovery: () => void;
  canMutate: boolean;
}

export const AssetsView: React.FC<AssetsViewProps> = ({
  devices,
  sites,
  filterMode,
  correlationsByDevice,
  riskByDevice,
  onSelectDevice,
  onOpenDiscovery,
  canMutate,
}) => {
  const [vendorFilter, setVendorFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const scopedDevices = devices.filter((d) => {
    if (filterMode === 'Camera' && d.deviceType !== 'Camera') return false;
    if (filterMode === 'DVR' && d.deviceType !== 'DVR') return false;
    if (filterMode === 'NVR' && d.deviceType !== 'NVR' && d.deviceType !== 'VMS') return false;
    if (vendorFilter !== 'ALL' && d.vendor !== vendorFilter) return false;
    if (statusFilter !== 'ALL' && d.status !== statusFilter) return false;
    return true;
  });

  const siteMap = Object.fromEntries(sites.map((s) => [s.id, s]));
  const vendors = Array.from(new Set(devices.map((d) => d.vendor)));

  const handleExportCsv = () => {
    const headers = [
      'Device ID',
      'Name',
      'Type',
      'Vendor',
      'Model',
      'Firmware',
      'Serial Number',
      'IP',
      'MAC',
      'Site',
      'Building',
      'Floor',
      'Location',
      'Status',
      'Risk Score',
      'Last Seen',
    ];
    const rows = scopedDevices.map((d) => [
      d.id,
      d.name,
      d.deviceType,
      d.vendor,
      d.model,
      d.firmware,
      d.serialNumber,
      d.ip,
      d.mac,
      siteMap[d.siteId]?.name || d.siteId,
      d.building,
      d.floor,
      d.location,
      d.status,
      String(riskByDevice[d.id]?.totalScore ?? 0),
      d.lastSeen,
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cctv-guardian-assets-${filterMode.toLowerCase()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const title =
    filterMode === 'ALL'
      ? 'Asset Management Inventory'
      : filterMode === 'Camera'
      ? 'IP Cameras Inventory'
      : filterMode === 'DVR'
      ? 'DVR / XVR Appliances'
      : 'NVR & VMS Servers';

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">{title}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            Showing {scopedDevices.length} managed devices · Click any row to open the 9-tab Device Inspector
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            className="px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1.5 whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            disabled={!canMutate}
            onClick={onOpenDiscovery}
            className="px-4 py-2 text-xs font-medium rounded-lg bg-sky-600 hover:bg-sky-700 disabled:opacity-50 disabled:cursor-not-allowed text-white flex items-center gap-1.5 whitespace-nowrap"
          >
            <Radar className="w-3.5 h-3.5" />
            <span>Discover Devices</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          {['ALL', 'Online', 'Degraded', 'Offline'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {st === 'ALL' ? 'All Status' : st}
            </button>
          ))}
        </div>

        <select
          aria-label="Filter by vendor"
          value={vendorFilter}
          onChange={(e) => setVendorFilter(e.target.value)}
          className="px-3 py-1.5 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-transparent focus:border-sky-500 focus:outline-none"
        >
          <option value="ALL">All Vendors</option>
          {vendors.map((v) => (
            <option key={v} value={v}>
              {v}
            </option>
          ))}
        </select>
      </div>

      {/* High-Density Enterprise Asset Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        {scopedDevices.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No surveillance assets match the selected filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setVendorFilter('ALL');
                setStatusFilter('ALL');
              }}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 bg-slate-50/70 dark:bg-slate-950/40">
                  <th className="py-3 px-4 font-medium">Device ID &amp; Name</th>
                  <th className="py-3 px-3 font-medium">Location / Building / Floor</th>
                  <th className="py-3 px-3 font-medium">Vendor &amp; Model</th>
                  <th className="py-3 px-3 font-medium">Firmware / Serial</th>
                  <th className="py-3 px-3 font-medium">IP / MAC</th>
                  <th className="py-3 px-3 font-medium">Status &amp; Last Seen</th>
                  <th className="py-3 px-4 font-medium text-end">Risk / CVEs</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {scopedDevices.map((d) => {
                  const risk = riskByDevice[d.id];
                  const activeCves = (correlationsByDevice[d.id] || []).filter(
                    (c) => c.matchStatus === 'Confirmed Match' || c.matchStatus === 'Unsupported Device'
                  ).length;

                  return (
                    <tr
                      key={d.id}
                      onClick={() => onSelectDevice(d)}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900 dark:text-slate-100">{d.name}</div>
                        <div className="text-[11px] text-slate-400 font-mono">
                          {d.id} · {d.deviceType}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="text-slate-700 dark:text-slate-300">{d.location}</div>
                        <div className="text-[11px] text-slate-400">
                          {d.building} · Floor {d.floor}
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="font-medium text-slate-800 dark:text-slate-200">{d.vendor}</div>
                        <div className="text-[11px] text-slate-400">{d.model}</div>
                      </td>
                      <td className="py-3 px-3 font-mono">
                        <div className="text-slate-700 dark:text-slate-300">{d.firmware}</div>
                        <div className="text-[11px] text-slate-400">{d.serialNumber}</div>
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums">
                        <div className="text-slate-800 dark:text-slate-200">{d.ip}</div>
                        <div className="text-[11px] text-slate-400">{d.mac}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div
                          className={`font-medium ${
                            d.status === 'Online'
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : d.status === 'Degraded'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {d.status}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                          {d.lastSeen.replace('T', ' ').slice(0, 16)}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-end font-mono tabular-nums">
                        <div
                          className={`font-semibold ${
                            risk.severity === 'Critical'
                              ? 'text-rose-600 dark:text-rose-400'
                              : risk.severity === 'High'
                              ? 'text-amber-600 dark:text-amber-400'
                              : risk.severity === 'Medium'
                              ? 'text-sky-600 dark:text-sky-400'
                              : 'text-emerald-600 dark:text-emerald-400'
                          }`}
                        >
                          {risk.totalScore}/100 ({risk.severity})
                        </div>
                        <div className="text-[11px] text-slate-400">{activeCves} matched CVEs</div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

interface DiscoveryModalProps {
  sites: Site[];
  onClose: () => void;
  onDiscoverComplete: (newDevice: SurveillanceDevice) => void;
}

export const DiscoveryModal: React.FC<DiscoveryModalProps> = ({
  sites,
  onClose,
  onDiscoverComplete,
}) => {
  const [siteId, setSiteId] = useState(sites[0]?.id || 'SITE-RYD-01');
  const [subnet, setSubnet] = useState(sites[0]?.subnet || '10.24.10.0/22');
  const [methods, setMethods] = useState<DiscoveryMethod[]>([
    'ICMP',
    'ARP',
    'ONVIF Discovery',
    'SNMP',
    'SSDP',
  ]);
  const [authorizedConfirmed, setAuthorizedConfirmed] = useState(true);
  const [deviceType, setDeviceType] = useState<DeviceType>('Camera');
  const [vendor, setVendor] = useState<'Hikvision' | 'Dahua'>('Dahua');
  const [scanning, setScanning] = useState(false);

  const toggleMethod = (m: DiscoveryMethod) => {
    setMethods((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]));
  };

  const runScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorizedConfirmed || methods.length === 0) return;
    setScanning(true);

    setTimeout(() => {
      const randOctet = Math.floor(Math.random() * 110) + 120;
      const site = sites.find((s) => s.id === siteId) || sites[0];
      const basePrefix = subnet.split('.').slice(0, 3).join('.');
      const newId = `DEV-${vendor === 'Dahua' ? 'DH' : 'HK'}-${Math.floor(100 + Math.random() * 899)}`;

      const discovered: SurveillanceDevice = {
        id: newId,
        siteId: site.id,
        customerId: site.customerId,
        name: `${site.city.slice(0, 3).toUpperCase()}-Discovered-${deviceType}-${randOctet}`,
        deviceType,
        vendor,
        model: vendor === 'Dahua' ? 'IPC-HFW3849T1-AS-PV' : 'DS-2CD2043G0-I',
        firmware: vendor === 'Dahua' ? 'V2.820.0000000.14' : 'V5.6.0',
        buildDate: '2021-05-12',
        latestFirmware: vendor === 'Dahua' ? 'V2.840.0000000.22' : 'V5.6.820',
        serialNumber: `${vendor.slice(0, 2).toUpperCase()}2021SN${randOctet}99`,
        ip: `${basePrefix}.${randOctet}`,
        mac: `3C:EF:8C:41:${randOctet.toString(16).toUpperCase()}:09`,
        vlan: 20,
        gateway: `${basePrefix}.1`,
        location: 'Perimeter East Zone',
        building: 'Annex Sector 3',
        floor: '1F',
        status: 'Online',
        lastSeen: new Date().toISOString(),
        discoveryMethod: methods.includes('ONVIF Discovery') ? 'ONVIF Discovery' : methods[0],
        parentNodeId: 'DEV-NVR-001',
        security: {
          httpsEnabled: false,
          tlsVersion: 'TLS 1.0',
          certificateStatus: 'Self-Signed',
          certificateExpiry: '2025-11-01',
          certificateFingerprint: 'SHA256:9A:22:BC:10:44:EF:88:12:00:34:55:66:77:88:99:AA',
          rtspExposure: 'Authenticated LAN',
          p2pEnabled: true,
          cloudServicesEnabled: true,
          upnpEnabled: true,
          onvifAuthMode: 'WS-UsernameToken (Digest)',
          passwordPolicyCompliant: true,
          firmwareAgeDays: 1300,
          internetExposed: false,
          sshTelnetOpen: false,
        },
        services: [
          { port: 80, protocol: 'TCP', serviceName: 'HTTP/ONVIF', state: 'Open', encrypted: false, banner: `${vendor}-HTTP` },
          { port: 554, protocol: 'TCP', serviceName: 'RTSP', state: 'Open', encrypted: false, banner: 'RTSP/1.0' },
        ],
        performance: { cpuPercent: 45, memoryPercent: 56, uptimeHours: 1200, bitrateMbps: 6.4, packetLossPercent: 0.0, activeStreams: 2 },
        logs: [
          {
            id: `L-${Date.now()}`,
            timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
            category: 'Audit',
            message: `Authorized discovery via ${methods.join(', ')} on ${subnet}`,
            actor: 'Discovery Engine',
          },
        ],
        evidence: {
          onvifXmlSnippet: `<tds:Manufacturer>${vendor}</tds:Manufacturer><tds:FirmwareVersion>${vendor === 'Dahua' ? 'V2.820' : 'V5.6.0'}</tds:FirmwareVersion>`,
          httpServerHeader: `Server: ${vendor}-Web`,
          snmpSysDescr: `${vendor} Surveillance Endpoint`,
          lastScanHash: `sha256:${Math.random().toString(16).slice(2, 18)}`,
          collectedAt: new Date().toISOString(),
        },
      };

      setScanning(false);
      onDiscoverComplete(discovered);
    }, 650);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs">
      <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Authorized Discovery Engine
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Sweep authorized surveillance VLANs using passive &amp; standards-based probes
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={runScan} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Target Site
              </label>
              <select
                value={siteId}
                onChange={(e) => {
                  const s = sites.find((x) => x.id === e.target.value);
                  setSiteId(e.target.value);
                  if (s) setSubnet(s.subnet);
                }}
                className="w-full px-3 py-2 text-xs rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              >
                {sites.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Authorized CIDR Subnet
              </label>
              <input
                type="text"
                value={subnet}
                onChange={(e) => setSubnet(e.target.value)}
                required
                className="w-full px-3 py-2 text-xs font-mono rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Discovery Protocols
            </label>
            <div className="flex flex-wrap gap-2">
              {(['ICMP', 'ARP', 'ONVIF Discovery', 'SNMP', 'SSDP'] as DiscoveryMethod[]).map((m) => {
                const active = methods.includes(m);
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => toggleMethod(m)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                      active
                        ? 'bg-sky-600/10 border-sky-600/40 text-sky-700 dark:text-sky-300'
                        : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-500'
                    }`}
                  >
                    {m}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Simulated Vendor Profile
              </label>
              <select
                value={vendor}
                onChange={(e) => setVendor(e.target.value as 'Hikvision' | 'Dahua')}
                className="w-full px-3 py-2 text-xs rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              >
                <option value="Dahua">Dahua</option>
                <option value="Hikvision">Hikvision</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Device Class
              </label>
              <select
                value={deviceType}
                onChange={(e) => setDeviceType(e.target.value as DeviceType)}
                className="w-full px-3 py-2 text-xs rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              >
                <option value="Camera">Camera</option>
                <option value="NVR">NVR</option>
                <option value="DVR">DVR</option>
              </select>
            </div>
          </div>

          <label className="flex items-start gap-2.5 text-xs text-slate-600 dark:text-slate-300 pt-1">
            <input
              type="checkbox"
              checked={authorizedConfirmed}
              onChange={(e) => setAuthorizedConfirmed(e.target.checked)}
              className="mt-0.5 rounded border-slate-300"
            />
            <span>
              I confirm this subnet is explicitly authorized for security discovery and CVE correlation auditing.
            </span>
          </label>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!authorizedConfirmed || methods.length === 0 || scanning}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white"
            >
              {scanning ? 'Probing Subnet...' : 'Start Authorized Scan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
