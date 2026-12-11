export type Language = 'en' | 'ar';
export type ThemeMode = 'dark' | 'light';

export type NavSection =
  | 'dashboard'
  | 'assets'
  | 'cameras'
  | 'dvr'
  | 'nvr'
  | 'topology'
  | 'vulnerabilities'
  | 'compliance'
  | 'reports'
  | 'alerts'
  | 'settings'
  | 'blueprint';

export type DeviceType = 'Camera' | 'DVR' | 'NVR' | 'VMS' | 'Switch' | 'Router' | 'Firewall';
export type DeviceVendor = 'Hikvision' | 'Dahua' | 'Axis' | 'Hanwha' | 'Uniview' | 'Cisco' | 'Fortinet';
export type DeviceStatus = 'Online' | 'Offline' | 'Degraded';
export type DiscoveryMethod = 'ICMP' | 'ARP' | 'ONVIF Discovery' | 'SNMP' | 'SSDP';

export type RiskSeverity = 'Critical' | 'High' | 'Medium' | 'Low' | 'Informational';
export type CorrelationMatchStatus = 'Confirmed Match' | 'Potential Match' | 'Patched' | 'Unsupported Device';

export type RBACRole = 'Super Admin' | 'Administrator' | 'Auditor' | 'Engineer' | 'Viewer';

export interface Customer {
  id: string;
  name: string;
  industry: string;
  totalLicensedDevices: number;
}

export interface Site {
  id: string;
  customerId: string;
  name: string;
  city: string;
  subnet: string;
  totalDevicesCount: number; // Supports 10,000+ fleet scale
}

export interface SecurityAuditConfig {
  httpsEnabled: boolean;
  tlsVersion: 'TLS 1.3' | 'TLS 1.2' | 'TLS 1.0' | 'None';
  certificateStatus: 'Valid CA' | 'Self-Signed' | 'Expired' | 'None';
  certificateExpiry: string;
  certificateFingerprint: string;
  rtspExposure: 'Encrypted (RTSPS)' | 'Authenticated LAN' | 'Unauthenticated / Exposed';
  p2pEnabled: boolean;
  cloudServicesEnabled: boolean;
  upnpEnabled: boolean;
  onvifAuthMode: 'WS-UsernameToken (Digest)' | 'Anonymous Allowed' | 'Disabled';
  passwordPolicyCompliant: boolean;
  firmwareAgeDays: number;
  internetExposed: boolean;
  sshTelnetOpen: boolean;
}

export interface DeviceService {
  port: number;
  protocol: 'TCP' | 'UDP';
  serviceName: string;
  state: 'Open' | 'Filtered' | 'Closed';
  encrypted: boolean;
  banner: string;
}

export interface DevicePerformance {
  cpuPercent: number;
  memoryPercent: number;
  uptimeHours: number;
  bitrateMbps: number;
  packetLossPercent: number;
  activeStreams: number;
}

export interface DeviceEventLog {
  id: string;
  timestamp: string;
  category: 'Audit' | 'Firmware' | 'Config' | 'Network' | 'Access';
  message: string;
  actor: string;
}

export interface DeviceEvidence {
  onvifXmlSnippet: string;
  httpServerHeader: string;
  snmpSysDescr: string;
  lastScanHash: string;
  collectedAt: string;
}

export interface SurveillanceDevice {
  id: string; // Device ID e.g. DEV-HK-001
  siteId: string;
  customerId: string;
  name: string;
  deviceType: DeviceType;
  vendor: DeviceVendor;
  model: string;
  firmware: string;
  buildDate: string;
  latestFirmware: string;
  serialNumber: string;
  ip: string;
  mac: string;
  vlan: number;
  gateway: string;
  location: string;
  building: string;
  floor: string;
  status: DeviceStatus;
  lastSeen: string;
  discoveryMethod: DiscoveryMethod;
  parentNodeId?: string;
  security: SecurityAuditConfig;
  services: DeviceService[];
  performance: DevicePerformance;
  logs: DeviceEventLog[];
  evidence: DeviceEvidence;
  unsupportedHardware?: boolean;
}

export type VulnSource = 'NVD' | 'MITRE' | 'CISA KEV' | 'Vendor Advisory';

export interface VulnerabilityRecord {
  cve: string;
  title: string;
  description: string;
  vendor: DeviceVendor | 'Generic ONVIF';
  affectedModels: string[];
  affectedFirmwarePrefixes: string[];
  fixedVersion: string;
  severity: RiskSeverity;
  cvss: number;
  publishedDate: string;
  sources: VulnSource[];
  cisaKevListed: boolean;
  references: string[];
  recommendedMitigation: string;
}

export interface CorrelationMatch {
  id: string;
  deviceId: string;
  cve: string;
  matchStatus: CorrelationMatchStatus;
  confidencePercent: number;
  detectedAt: string;
  vulnerability: VulnerabilityRecord;
}

export interface RiskBreakdown {
  totalScore: number; // 0 - 100
  severity: RiskSeverity;
  cvssComponent: number; // max 35
  firmwareAgeComponent: number; // max 20
  securityConfigComponent: number; // max 25
  exposureComponent: number; // max 10
  missingUpdatesComponent: number; // max 10
}

export interface ComplianceControl {
  id: string;
  framework: 'ISO 27001' | 'NIST CSF' | 'IEC 62443' | 'CIS Controls';
  controlCode: string;
  title: string;
  description: string;
  checkKey:
    | 'https_tls'
    | 'rtsp_auth'
    | 'upnp_disabled'
    | 'p2p_disabled'
    | 'password_policy'
    | 'firmware_currency'
    | 'no_critical_cve'
    | 'onvif_auth';
}

export type AlertType =
  | 'Device Offline'
  | 'New Device'
  | 'Firmware Change'
  | 'Configuration Change'
  | 'New Vulnerability Match';

export interface SecurityAlert {
  id: string;
  type: AlertType;
  severity: RiskSeverity;
  deviceId: string;
  deviceName: string;
  siteId: string;
  title: string;
  details: string;
  timestamp: string;
  status: 'Open' | 'Acknowledged' | 'Resolved';
}

export interface PlatformUser {
  id: string;
  name: string;
  email: string;
  role: RBACRole;
  mfaEnabled: boolean;
  lastLogin: string;
  status: 'Active' | 'Locked';
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorEmail: string;
  actorRole: RBACRole;
  action: string;
  target: string;
  ipAddress: string;
  outcome: 'Success' | 'Denied';
}

export interface ActiveSession {
  id: string;
  userId: string;
  userEmail: string;
  deviceInfo: string;
  ipAddress: string;
  startedAt: string;
  expiresAt: string;
  current: boolean;
}
